# PR B — 可信机器人通知与只读诊断（不含自动派发）

**分支**：`feat/trusted-bot-notification`（基于 `feat/card-content-read`）
**建议合并顺序**：2/3。依赖 PR A（引用卡片读取与 `fetchVerifiedCardContent`）；本分支为后续的面板名单合并与群选择（D）提供可信通知配置、校验与群目录读取。

## 动机

运维机器人会把“PR 已就绪、请评审”之类的通知卡片发到群里。此前这类应用发送者要么被用户路径拒绝，要么需要人工再发一遍。本 PR 增加一条默认关闭、逐项校验的可信来源通道，并把“机器人加入了哪些群、哪些来源发送者已被核实”做成只读诊断能力；本分支**只识别、记录和诊断，不自动派发评审，也不写 GitHub**。

## 改动范围与关键文件

- `src/worker/feishu/trustedNotification.ts`（新增）：`evaluateTrustedNotification` / `evaluateTrustedNotificationWithCardContent`、`TrustedNotificationGate`（消息级去重、按 head 的评审冷却）、`VerifiedTrustedSenderRegistry`（仅同机器人、同群、同租户的已接受 app 发送者）、诊断行格式化与发送者类型脱敏；不含评审提示词、隔离执行器判定或任何派发/写 GitHub 代码。
- `src/shared/trustedSenders.ts`（新增）：单一允许发送者列表的规范化/迁移，兼容旧 `trustedNotifications.senderBotOpenId`，`resolveTrustedChatIds` 让旧 `chatId` 固定群优先于合并后的 `allowChats`，且绝不把固定群复制进用户放行列表。
- `src/shared/chatDirectory.ts` + `src/worker/feishu/chatDirectory.ts`（新增）：只调用 `im.v1.chat.list` 的只读群目录，最多扫描 10 页、只保留可核实的 `oc_…` chat_id、排除 p2p/已解散群、标记重名，并把权限/身份错误映射为枚举，不回显原始 API 文本。
- `src/shared/types.ts`：`TrustedNotificationScope/Config`、默认关闭配置、`ChatDirectoryEntry/Page/Status`、`VerifiedSenderSuggestion`、`ListBotChatsInput/Result`。
- `src/shared/validation.ts`：`parseTrustedNotifications`（缺失 scope 视为 `chat`，非法值拒绝，缺失 `chatId` 不再报错，交由运行时 `chat_unset` fail-closed）、`validateListBotChatsInput`（分页/页大小上限）。
- `src/shared/protocol.ts`：新增 `bots.listChats` RPC 类型。
- `src/worker/feishu/botManager.ts`：在用户解析之前先跑可信门；拒绝时只记录非 user 发送者的诊断，接受时做消息级去重、写诊断、记录已核实发送者；**本分支到此为止，不调用任何派发回调**。
- `src/worker/index.ts`：`bots.listChats` 处理器（用该机器人自己的租户 token 只读列群，日志只写枚举/错误码）、切换 appId/domain 或删除机器人时清空已核实发送者。
- `src/worker/store/botStore.ts`：加载/创建/更新时执行 `migrateTrustedNotificationSettings`，旧字段合并且不放宽范围。
- `src/worker/feishu/messageParser.ts`：补齐 `tenant_key`、`sender.tenant_key`、`mentioned_type` 事件字段（供租户与结构化 @ 校验）。
- `src/worker/feishu/contextFetcher.ts`：新增 `fetchVerifiedCardContent`，仅在响应证明 `message_id`、`chat_id` 与事件一致、未删除、仍为 `interactive` 时返回原始卡片 JSON，否则返回 `undefined`。
- `docs/trusted-bot-notifications.md`（新增）：配置、校验链、去重语义、诊断与安全边界。
- `test/bridge.test.ts`：可信门、发送者类型、租户/群/@/PR 校验、卡片回退、去重、发送者注册表、迁移与作用域校验等用例。

## 用户可见变化

- 面板/配置中可出现 `trustedNotifications`（默认关闭）；旧配置加载后行为不变。
- 启用后，只有精确匹配来源机器人 `open_id`、结构化 @ 本机器人、租户一致、群范围满足、且只含唯一 PR 通知的事件才会被识别；其他应用发送者只留下脱敏诊断。
- 群目录 RPC 可以让面板列出“机器人已加入且可核实的群”，不读取群消息、不申请权限。
- 本分支不会启动 Agent、不会评论/批准、不会合并或推送。

## 默认行为

- `trustedNotifications.enabled` 默认 `false`；缺失 scope 视为 `chat`，`anyGroup` 必须显式选择。
- 旧 `senderBotOpenId` 只并入 `triggers.allowUsers`，不再作为第二份名单；旧 `chatId` 固定群保持优先且不会被复制到 `allowChats`，因此不会放宽普通用户消息。
- 空群列表、缺失身份、租户不一致、非结构化 @、多个 PR 等全部 fail-closed。
- 本分支无任何 GitHub 写操作；自动评审派发不在本 PR 范围。

## 安全边界与残余风险

- 身份只做结构化字段的精确字符串匹配，不使用显示名、标题或正文中的自称；自身输出被拒绝；发送者类型进入日志前被脱敏为有界枚举。
- 群目录只走 `im.v1.chat.list`，不触碰消息 API；错误只暴露枚举与错误码，不回显原始 API message。
- 允许发送者列表现在是“用户 + 通知机器人”的单一列表，由事件真实的 `sender_type` 决定走用户路径还是可信路径；应用发送者永远不会进入用户/管理员权限路径。
- 诊断不是沙箱：本 PR 不启动任何 Agent，也不存在评审提示词或执行策略代码；以操作者身份派发 Agent 的路径不在本 PR 范围。

## 验证方式

- `npm test`：本分支提交时 80 个测试通过（15 个 suite）；A+B+D 尖端累计 99 个测试、20 个 suite 通过。
- `npx tsc --noEmit`：通过。
- `npm run build`：通过。
- `npm run validate`：`orca plugin validate .` 通过。

## 真机验证

- 已验证：自动化测试使用真实事件字段形状与模拟 Feishu 群列表/消息响应；类型检查、构建、插件校验在本机通过。
- 未验证：未连接真实飞书租户验证群列表权限、事件租户字段和不同版本的卡片回退；`bots.listChats` 的真实权限/限流表现需要真机回归。

## dist 产物

本分支包含构建产物：按仓库惯例提交由本分支源码重新构建的 `dist/worker.mjs`、`dist/panel.js`、`dist/panel.css`。
