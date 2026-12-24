# 其他飞书机器人消息自动回复

Owner decision (2026-12-24): 所有 bot 消息都回。允许群里的其他机器人/应用消息都要接、都要回，包括 `@all` 广播和没有 @ 本机器人的消息。此前“只回 @、忽略 @all”的建议作废。

本方案只改 `feishu-connector` 接收与回复路径。可信来源通知插件继续只做诊断，不作为回复通道。不合并、不部署、不重启线上连接器。

## 1. 现状与问题

目标：The Herald Bot 在已允许的群里，自动回复其他飞书机器人发出的全部消息。

当前缺口（基线 `ed043ef` / `origin/main`）：

- `src/worker/feishu/messageParser.ts` 丢弃所有 `sender_type !== 'user'` 的事件，机器人/应用消息进不了解析结果。
- `src/worker/feishu/botManager.ts` 在解析失败后直接返回，因此不会为 bot/app 消息启动会话。
- 扫码开通与 README 目前只申请 `im:message.group_at_msg:readonly`，只能收到用户 @ 本机器人的群消息。
- 要接收其他机器人的群消息，飞书公开文档要求 `im:message.group_msg.include_bot:read`（群内用户与其他机器人的全部消息）。若只收 @，至少需要 `im:message.group_at_msg.include_bot:readonly`。Owner 选择全部 bot 消息，因此按前者规划。
- `docs/trusted-bot-notifications.md` 已记录：本租户是否开通 include_bot 类权限尚未核实。
- 可信来源通知插件默认关闭，且只写诊断、不启动 Agent；启用后会把 bot 消息标成 `handled`，从而挡住普通接收路径。它不能改造成回复通道。

约束：

- 人类发送者的白名单、管理员、私聊、群聊 @ 规则保持不变。
- 不回复本机器人自己的消息。
- 不回复 system / anonymous / unknown 发送者。
- 缺少稳定 `sender open_id` 时 fail closed。
- 同一 `message_id` 只回复一次。
- 需要防止两个机器人互相回复形成死循环。
- Bot 发送者不是报障人；普通 bot 闲聊或状态帖仍要回复，不能只回「这不是要接的产品问题，我不开单。」
- 回复里不要 `@all`。
- 不写密钥，不打印 `appSecret` / token / 完整 `bots.json`。

## 2. 最佳实践

飞书接收消息事件 `im.message.receive_v1` 用 `sender_type` 区分 user 与 bot。公开资料里事件页写 `user`/`bot`，消息列表 API 写 `user`/`app`/`anonymous`/`unknown`。稳妥做法是精确接受 `app` 与 `bot`，其余非 user 值一律拒绝。

身份只认平台给出的 `sender.sender_id.open_id`。显示名、正文里的 @、卡片自称都不是身份证明。缺 open_id 就丢弃。

群消息权限按场景拆开：只收用户 @、收用户与其他机器人的 @、收用户全部群消息、收用户与其他机器人的全部群消息，是四类不同 scope。本需求要收允许群里其他机器人的全部消息，对应 `im:message.group_msg.include_bot:read`。该权限仅自建应用可申请，且通常需要管理员批准。代码只能声明“需要申请”，不能声称租户已经授予。

防回环的常见做法是：忽略自己、按 `message_id` 去重、忽略对己方回复的确认、切断双方互相回复的下一跳。本实现采用这四层，而不是按显示名或正文猜测对方身份。

行业里也有“只回 @bot”的更窄策略。Owner 已否决该策略，因此允许群内的 bot 消息不再要求 @。

## 3. 用户旅程

1. 管理员在飞书开放平台为当前应用申请 `im:message.group_msg.include_bot:read`，创建版本并发布。未授予前，其他机器人的群消息不会推送到本连接器。
2. 人类同事继续按现有规则使用：白名单、私聊开关、群聊需 @。这些路径不变。
3. 已允许群里，另一只机器人发出消息（含 `@all`、不含 @ 本机器人）。连接器接受该消息并启动回复。
4. 若来信已在话题内，回复留在原话题；否则回复到该条消息。
5. 本机器人自己的消息、系统/匿名/未知发送者、缺少 open_id 的事件被丢弃。
6. 同一条来信只回一次。对方若只是确认我方上一条回复，或双方将继续互回，本机器人停在对该来信的一次回复。
7. 普通 bot 状态帖仍得到正常回复。只有 bot 消息本身构成既有接活规则下的产品故障或产品变更时，才按接活规则开单。
8. 线上 Herald Bot 在 Owner 要求安装新构建之前保持原行为。

本任务无面板交互改动，省略样式与交互章节。

## 4. 代码变更

责任边界：

- `messageParser.ts`：接收路径接受 `sender_type` 为 `user` / `app` / `bot`。user 路径判定保持原样。bot/app 必须带稳定 `open_id`；等于本机器人 `botOpenId` 则丢弃；本机器人身份未知时对 bot 消息 fail closed。bot 私聊不接入，只处理 `group` / `topic` / `topic_group`。解析结果增加 `senderKind: 'user' | 'bot'`。
- `ruleEngine.ts`：人类规则不变。bot 发送者仍走 deny 名单；`whitelistOnly` 时只因允许群放行，不把 bot open_id 当成用户白名单或管理员。允许群内的 bot 消息跳过 `groupRequireMention`。
- `botLoopGuard.ts`：记录已回复的 bot 来信与本机器人发出的消息 ID。同一 `message_id` 不二回。对方若只是对我方上一条回复做纯确认（如「收到」「好的」「thanks」），包括该确认回复了我方 outbound，则不再开新一轮。后来的 bot 消息只要带有新内容，即使仍在同一话题、同一 root 或回复了先前消息，也要再回一次。不把新内容当成确认。
- `botManager.ts`：解析后继续走现有 `message_id` 去重；包装 client 的 reply/create，记录 outbound ID 供 loop guard 使用。
- `pipeline.ts`：bot 来信注入宿主说明，标明发送者是其他机器人、不是报障人；普通闲聊仍要回复；禁止 `@all`。bot 发送者不执行 `/new` `/stop` 等会话控制。已在话题内则 `reply_in_thread`；否则回复到该消息。
- `trustedSourceNotification.ts`：继续只做诊断。诊断完成后改为 `pass`，把 bot 消息交回普通接收路径，避免插件启用时吞掉回复。插件本身仍不启动 Agent、不写 GitHub。
- `qrOnboarding.ts`、`README.md`、本文件与 `docs/trusted-bot-notifications.md`：补充所需 scope，明确租户是否已授予尚未核实。

数据归属：不新增持久化配置。loop guard 只放在进程内，随 worker 重启清空。不把 bot 发送者写入 `allowUsers` / `adminUsers`。

## 5. 阶段与排期

1. 方案落盘（本文件）。验收：八个计划章节齐全，界面章节按任务省略。
2. 接收路径与规则。验收：user 解析与规则测试保持原结果；`app`/`bot` 可解析；缺 open_id、自身、anonymous/unknown 丢弃。
3. 触发、回复位置、loop guard、prompt 说明。验收：允许群内未 @ 的 bot 消息可进入处理；人类未 @ 仍拒绝；重复 `message_id` 忽略；纯确认不再开新一轮；同一话题里后来的有内容消息仍回复。
4. 权限文档与扫码 scope 列表。验收：README / qrOnboarding 出现 `im:message.group_msg.include_bot:read`，并写明尚未核实租户授权。
5. 本地 `typecheck` / `test` / `build` / `validate`。验收：全部通过。
6. 开 Draft PR。验收：PR 正文以指定首行开始；不合并、不安装到线上连接器。

## 6. 文档变化

- 新增本方案 `docs/bot-auto-reply.md`。
- 更新 `README.md` 手动开通权限列表。
- 更新 `docs/trusted-bot-notifications.md`：用户路径现在可以接受 bot/app；include_bot 权限仍未在本租户实测。
- 可信通知插件说明改为：诊断后把事件交回普通接收路径，回复不由该插件执行。

## 7. 验证

本地：

```sh
npm run typecheck
npm run test
npm run build
npm run validate
```

用例至少覆盖：

- user 路径解析与 `groupRequireMention` 不变
- 其他 bot/app 被接受
- 本机器人自己的消息被忽略
- 缺少 sender open_id 被丢弃
- 重复 `message_id` 被忽略
- 纯确认（收到 / 好的 / thanks）被忽略，包括回复我方 outbound 的确认
- 同一话题里后来带有新内容的 bot 消息仍被回复
- anonymous / unknown / system 被丢弃
- 允许群内未 @ 的 bot 消息通过规则；人类未 @ 仍不通过

不在本次验证：真实租户是否已授予 include_bot 权限、真实群里其他机器人事件的 `sender_type` 实测、把新构建装进线上 Orca 连接器。

计划偏移将在执行后补记。

## 8. 执行记录

基线：`ed043efb03116955a88ed90c3c7acfe017c63b37`（`origin/main`）。

已执行：

- `npm run typecheck`：通过
- `npm run test`：195 通过，0 失败
- `npm run build`：通过
- `npm run validate`：通过

未执行：`orca plugin dev reload`、线上安装、租户权限核验、真实群消息实测。线上连接器保持原构建。
