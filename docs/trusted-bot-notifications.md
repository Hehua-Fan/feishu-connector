# 可信来源机器人通知（默认关闭）安全说明

本文件记录 `feat/card-content-and-trusted-review` 工作树中可信通知入口的设计、已核实事实、未实测项与残余风险。该分支只包含卡片读取（A）、可信通知的识别与只读诊断（B）以及面板名单与群选择（D），**不包含自动评审派发**。只做了本地代码与合成事件测试，未安装、未修改线上配置或租户权限、未访问真实群消息或凭据、未推送、未对真实 PR 发起评审或批准。

## 1. 现有过滤与本次改动位置

- 接收入口在 `src/worker/feishu/messageParser.ts` 的 `parseFeishuMessageEvent`：人类发送者仍只接受 `sender_type === 'user'`。`sender_type` 为 `app` 或 `bot` 的群消息现在可以进入普通回复路径，但必须带稳定 `open_id`，且不能是本机器人自己。回复还要求该消息 @ 本机器人或 `@all`；两者都没有则忽略。`anonymous` / `unknown` / `system` 仍丢弃。
- 宿主在 `src/worker/feishu/botManager.ts` 收到 `im.message.receive_v1` 后，先调用通用插件 Hook `beforeMessageParse`；官方 `trusted-source-notification` 插件在该 Hook 中复用 `src/worker/feishu/trustedNotification.ts` 的安全校验。
- 该插件只写诊断，随后返回 `pass`，不作为回复通道。用户消息仍走原解析器与 `evaluateTriggerRules`；白名单、管理员、私聊与 @ 规则完全不变。插件自己的发送者与群配置不会写入 `allowUsers` / `allowChats` / `adminUsers`。
- 其他机器人自动回复的方案见 [docs/bot-auto-reply.md](./bot-auto-reply.md)。

## 2. 事件与身份字段（已核对的公开资料）

`@larksuiteoapi/node-sdk` 的 `im.message.receive_v1` 处理参数（`types/index.d.ts`）包含：

- `sender.sender_type: string`（SDK 类型只标 `string`，没有枚举）
- `sender.sender_id.open_id? / user_id? / union_id?`
- `message.chat_id`、`chat_type`、`message_id`、`message_type`、`content`
- `message.mentions[]`（`id.open_id`、`mentioned_type`、`name`）
- 顶层与 `sender` 上的 `tenant_key`

`sender_type` 的实际取值来自公开文档，不是猜测：

1. `im.message.receive_v1` 事件文档把 `sender_type` 描述为 `"user"（用户）` 或 `"bot"（机器人）`，并说明可用它区分 user/bot：<https://open.feishu.cn/document/server-docs/im-v1/message/events/receive>
2. 消息列表 API 文档把 `sender_type` 列为 `user` / `app` / `anonymous` / `unknown`：<https://open.feishu.cn/document/server-docs/im-v1/message/list>
3. Lark 国际站的事件页只写了 `user`：<https://open.larksuite.com/document/server-docs/im-v1/message/events/receive>

因此本实现把 **`app` 与 `bot` 视为同一种应用发送者**，只做精确白名单匹配；`anonymous`、`unknown`、`system` 及其他任何值一律拒绝，不因“看起来像机器人”而放宽。诊断里的 `senderTypeToken` 会记录脱敏后的真实 token（见第 5 节），下一次真实事件即可核实当前租户到底发的是 `bot` 还是别的值。

关键结论：

1. 事件里**没有**来源应用的 `app_id` 字段，可用稳定身份只有 `sender_id.open_id`。
2. `sender_type` 为 `app`/`bot` 时 Feishu 是否一定填充 `sender_id.open_id`，**无法从本地源码或离线类型确定**，必须在真实租户实测；缺失时以 `sender_identity_missing` fail closed。
3. 结构化提及以 `message.mentions[].id.open_id` 为准；显示名、正文里的 `@名字`、卡片自称身份都不是身份证明。

## 3. 接受条件（缺一即拒绝）

同时满足以下全部条件才视为“已验证通知”（也仅到此为止，见第 4 节）：

1. `sender_type` 归一化后属于精确白名单 `app` / `bot`（用户消息交给原路径，应用发送者永不进入用户解析器、管理员或 GitHub 写入路径；`anonymous` / `unknown` / `system` 等一律拒绝）。
2. 当前 Bot 已启用官方插件 `bot.plugins['trusted-source-notification'].enabled === true`。
3. 群范围可解析：缺失按旧的 `chat` 处理，`anyGroup` 必须显式保存；其他值一律拒绝（`scope_invalid`），不猜测、不隐式放宽。
4. 插件配置 `senderOpenIds` 非空；它只包含可信应用发送者，不与 Agent 的允许用户混用。
5. `chat` 范围需要至少一个插件 `chatIds`；事件 `message.chat_id` 必须与其中一项精确相等。为空时报 `chat_unset`，绝不自动变成 `anyGroup`；群不匹配报 `chat_mismatch`。`anyGroup` 不要求群绑定，但事件仍必须是本机器人收到、可见的群消息。
6. 本机器人 `botOpenId` 非空。
7. `sender.sender_id.open_id` 存在，且精确出现在插件 `senderOpenIds` 中（不按显示名、正文 @ 或 ID 外观猜身份）。
8. 发送者不等于本机器人 `botOpenId`（拒绝自身，防回环）。
9. 若顶层与 `sender.tenant_key` 同时存在，则必须相等。
10. 群类型属于 `group` / `topic` / `topic_group`。
11. `message.mentions[]` 中存在 `id.open_id === 本机器人 botOpenId` 的结构化提及。
12. 可见内容（文本、富文本、卡片可见文本与可见链接）中**恰好一个**不同的 GitHub PR。以下形式都归一化到同一个 `.../pull/<n>`，不会因按钮而误判为两个 PR：`/files`、`/commits`、`?query`、`#fragment`、`.diff`、`.patch`；但指向另一个编号的 `.diff` 仍算第二个 PR。回调值、表单值、隐藏模板数据不参与提取。
13. **卡片正文回退**（仅 `message_type === 'interactive'` 且事件自带内容里一个 PR 都没有时）：用已认证的飞书 client 调 `im.v1.message.get`，以 `card_msg_content_type=user_card_content` 读取同一条消息的原始卡片 JSON，失败时回退普通格式，再交给**同一个**共享解析器与唯一 PR 归一化。只有同时满足以下条件才采用返回值：返回条目的 `message_id` 与事件一致、`chat_id` 与事件一致（绝不跨群）、未被删除、`msg_type` 仍为 `interactive`。任何不一致、`chat_id` 缺失（权限不足）、读取失败、空内容，都维持原来的 `pr_missing` 拒绝。事件自身已经出现两个不同 PR 时为 `pr_ambiguous`，不再回退（原始卡片只能增加链接、不能减少，避免猜测）。
14. 消息 ID 未在冷却窗口内处理过（同一事件重投只处理一次），且同一 `(群, 来源机器人, PR, head 提交)` 未在 10 分钟冷却内重复触发。去重键包含 head，因此作者推送新提交后可以再次评审；冷却只抑制同一 head 的短时间重复通知，绝不跨 head 生效。

任一不满足都 fail closed。

## 4. 执行通道：仅诊断，不派发

通过全部证明的通知**不会**启动 Agent，也**不会**写 GitHub。`trusted-source-notification` 插件在接收后只做两件事：

1. 写一条脱敏诊断：`verified dispatch=disabled reason=feature_not_enabled github=none`；
2. 调用 `VerifiedTrustedSenderRegistry.record()` 记住“同一机器人、同一群、同一租户、同一 app 发送者 open_id”这一事实，供面板复用。

诊断完成后返回 `{ action: 'pass' }`，把事件交回普通接收路径。本插件仍然不启动 Agent，也不写 GitHub。普通用户消息同样返回 `pass`，继续走 `parseFeishuMessageEvent` → `evaluateTriggerRules` → `handlers.onMessage`。

本工作树中不存在以下内容：

- `src/worker/feishu/trustedReview.ts`；
- `MessagePipeline.handleTrustedNotification` 或任何 `onTrustedNotification` 派发回调；
- 任何 `gh` 调用、PR 读取、评论、批准、合并、auto-merge、merge queue 或 `git push` 代码；
- 任何以操作者身份启动评审 Agent 的路径。

`trustedNotification.ts` 中也不存在评审提示词或执行策略代码：没有固定评审 system prompt、没有构造评审提示词的函数、没有隔离执行器的判定与降级逻辑。`TrustedNotificationGate` 中基于 head 的冷却函数（`admitReview` / `admitSkipNotice`）保留在模块中并有单元测试，但本工作树没有任何派发路径消费它们；运行期只使用消息级去重（`admitMessage`）。

### 4.1 为什么本 PR 不含自动评审派发

以操作者身份派发 Agent、并代表操作者发表 GitHub 评论或批准，属于维护者内部的评审流程，涉及权限与责任边界，不适合随上游插件发布。本工作树因此不包含任何评审派发、提示词或执行策略代码；若未来要引入，必须先由宿主提供可验证的隔离只读执行器（独立身份、无 GitHub 写入、无任意命令），并另行提交设计。

### 4.2 保留的既有安全约束

来源机器人精确 `open_id`、结构化 @、唯一 PR、租户一致性、自身消息防回环、卡片内容仅作数据、消息级去重等全部保持不变（见第 3 节）。可信通道不会把来源机器人加入 `adminUsers`，也不给它审批卡片、切换工作区或命令能力。

## 5. 诊断（最小隐私）

日志 scope 为 `plugins`，并带 `[plugin:trusted-source-notification]` 前缀；拒绝行只含枚举与布尔，以及一个脱敏的发送者类型 token：

```
arrival=yes senderType=app senderTypeToken=bot msgType=text chatType=group scope=chat chatMatch=no senderMatch=yes mentionMatch=no prFound=no reason=chat_mismatch
```

通过校验的通知只有两行：

```
arrival=yes senderType=app senderTypeToken=bot msgType=interactive chatType=group scope=chat chatMatch=yes senderMatch=yes mentionMatch=yes prFound=yes reason=accepted
verified dispatch=disabled reason=feature_not_enabled github=none
```

同一 `message_id` 重投时额外标记：

```
arrival=yes ... reason=accepted gate=duplicate_message
```

- 没有任何 `dispatch=started` / `dispatch=failed` / `github=comment` / `github=approve` 行，因为不存在派发与 GitHub 写路径。
- `senderTypeToken` 只保留 `[a-z0-9_-]`、最多 16 个字符的小写原始值；缺失为 `none`，超长或含其他字符一律为 `invalid`（不会截断成半截 ID）。它用于核实租户真实的 `sender_type`（例如现场日志只显示归一化后的 `other`，新 token 会直接给出 `bot`/`app`/其他值）。
- `msgType` 是事件 `message_type` 的枚举化脱敏值：只保留 `[a-z0-9_-]`、最多 32 个字符的小写原值；缺失为 `none`，超长或含其他字符一律为 `invalid`。用于区分“这次到底是文本还是卡片（`interactive`）”，不含正文、消息 ID、群 ID 或其他标识。
- 不记录正文、消息 ID、群 ID、open_id、tenant_key、PR URL、命令输出、密钥或原始事件。
- 拒绝原因包括：`trusted_disabled`、`not_configured`、`scope_invalid`、`bot_identity_unavailable`、`unsupported_sender_type`、`malformed_event`、`untrusted_chat`、`chat_unset`（`chat` 范围没有任何群）、`chat_mismatch`（配置了别的群）、`sender_identity_missing`、`self_message`、`untrusted_sender_bot`、`tenant_mismatch`、`mention_missing`、`pr_missing`、`pr_ambiguous`、`non_canonical_pr`；去重时额外标记 `gate=duplicate_message`。
- 面板在「插件」页提供独立的「可信来源通知」卡片、启用开关、发送者列表、范围和群选择器，并固定说明该功能仅诊断：通过校验后不启动 Agent、不评论、不批准、不合并、不推送。

## 6. 所需配置

```json
{
  "plugins": {
    "trusted-source-notification": {
      "enabled": true,
      "config": {
        "senderOpenIds": ["ou_通知机器人A", "ou_通知机器人B"],
        "scope": "chat",
        "chatIds": ["oc_指定群的真实_chat_id"]
      }
    }
  }
}
```

- `senderOpenIds` 与 Agent 的 `triggers.allowUsers` 完全独立；只对结构化应用发送者生效，不给普通用户、管理员或 Agent 命令授权。
- `chatIds` 与 Agent 的 `triggers.allowChats` 完全独立；插件群选择器只修改插件草稿，不会顺带允许群成员发起 Agent 任务。
- `scope: "chat"` 为默认，要求至少一个 `chatIds`；`scope: "anyGroup"` 必须显式选择，空列表、字段缺失或旧配置迁移都不会自动放宽。
- 未提供插件设置或 `enabled: false` 时完全关闭（默认）。启用后也只记录诊断，不需要 `gh`，不会产生任何 GitHub 写操作。
- 群列表按钮只读取当前 Bot 已加入的群，按需分页/按名称搜索；无法读取时保留手动输入，不自动申请权限、不读取群消息。
- 兼容迁移按收窄原则执行：旧 `chatId` 只迁入插件 `chatIds`，绝不复制到 Agent `allowChats`；旧 `senderBotOpenId` 只迁入插件 `senderOpenIds`。若 0.6 时代已把来源 ID 合并进 `allowUsers`，迁移会复制当时实际校验过的候选集合到插件配置以保持原行为，但不会新增或扩大任何 Agent 列表。旧字段迁移后不再作为运行时配置读取。

## 7. 可以安全上线的部分与仍需真群验证的点

### 可以安全上线（纯本地、失败即关闭、无副作用）

1. 默认关闭、按插件 `senderOpenIds` 中的精确 `open_id` 判定；`chat` 范围再叠加插件 `chatIds`，`anyGroup` 必须显式选择，缺任一证明即拒绝。
2. 自身拒绝与消息级去重（防回环、防重投）；运行期不读取 GitHub、不调用 `gh`。
3. `.diff` / `.patch` / `/files` 等同一 PR 子资源归一化，避免把一个 PR 误判为两个，同时不让不同编号的 `.diff` 逃过歧义检测。
4. 卡片正文回退范围极窄：仅 `interactive` 且事件自带内容无 PR 时，才按事件自身的 `chat_id` + `message_id` 读取同一条消息的原始卡片；严格校验返回条目的 `message_id`/`chat_id` 一致、未删除、仍为卡片，不一致或读取失败一律维持 `pr_missing`。绝不跨群、不按标题/正文猜 PR、不用 GitHub 搜索兜底。
5. 最小隐私日志（枚举、布尔、脱敏 `senderTypeToken` 与 `msgType`、固定的 `dispatch=disabled github=none`）与插件卡片“仅诊断”说明。
6. 普通用户流程完全不变（白名单、管理员、私聊、@ 规则原样保留）；插件发送者与群列表不会写入用户放行范围。
7. **不派发**：合法通知的终点是一条诊断日志和一条已核实发送者记录；工作树中没有 Agent 派发、评论、批准、合并或推送代码。

### 仍需真群 / 真租户验证（未实测）

1. **租户授权未核实**：扫码开通列表现已包含 `im:message.group_msg.include_bot:read`，用于接收群内用户与其他机器人的全部消息。当前线上应用是否已授予该权限，本环境无法核实。若未授予，其他机器人的群消息不会到达；仅有 `im:message.group_at_msg:readonly` 时仍然只能收到用户 @。`im:message.group_at_msg.include_bot:readonly` 只覆盖其他机器人 @ 本机器人的消息，不足以收到其他机器人的 `@all`。连接器只在其他机器人 @ 本机器人或 `@all` 时回复。上述 scope 是否已开通、事件是否真的会推送，**均未实测**。
2. **真实 `sender_type` token 未实测**：公开文档在 receive 事件写 `user`/`bot`，在消息列表写 `user`/`app`/`anonymous`/`unknown`。本实现只按精确白名单接受 `app` 与 `bot`，并新增 `senderTypeToken` 记录真实值；下一次真实事件即可确认当前租户给的是哪一个，不需要再猜。`app`/`bot` 是否一定带 `sender_id.open_id` 仍未知；缺失时 `sender_identity_missing` fail closed，不会误触发。
3. **长连接无逐事件签名**：来源真实性依赖 SDK 用应用凭据建立的已认证长连接与 Feishu 填充的 sender 字段；未做 webhook 那类逐事件签名校验。
4. **未做真实群消息、真实卡片、真实凭据测试**；PR 提取只支持 `https://github.com/<owner>/<repo>/pull/<n>`（含 `.diff`/`.patch` 子资源），不含 GitLab/企业域名。
5. **卡片正文回退的租户权限与返回格式未实测**：需要机器人能以自身身份读取该条群消息（`im:message` / 群历史读取类权限）。`im.v1.message.get` 的 `card_msg_content_type=user_card_content` 是否对“其他机器人发出的卡片”返回带按钮 URL 的原始 JSON、旧租户是否支持该参数（失败会回退普通格式），都只能在真群确认。若返回的 `body.content` 仍只是已渲染内容（不含按钮目标），结果会维持 `pr_missing`，这是预期内的 fail closed，不会猜测。

## 8. 当前改造校验边界

- 已完成 TypeScript 静态检查，确认早期 Hook、官方插件、配置迁移与插件群选择器类型闭合。
- 按本次任务约束未新增、修改或运行单元测试；旧测试文件中的本地未提交改动保持原样。
- 未连接真实飞书租户，未验证群列表权限、机器人事件实际 `sender_type`、卡片回退格式或真实通知到达。
- 未安装、未修改真实 Bot 配置、未启动 Agent、未调用 `gh`、未提交或推送代码。
