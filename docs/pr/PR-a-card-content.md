# PR A — 读取交互卡片正文与按钮链接

**分支**：`feat/card-content-read`（基于 `v0.4.0` / `a5e1b87`）
**建议合并顺序**：1/4。本 PR 不依赖其他三个功能分支；B/C/D 均以本分支为底座依次叠加。

## 动机

飞书交互卡片此前只把标题读成 `[Card: …]`，正文、按钮文字和按钮真实链接全部丢失。用户在群里引用一张发布卡片、或转发一张包含 PR 链接的卡片时，Agent 看不到卡片内容，也无法知道按钮指向哪个 URL，容易靠仓库名或搜索结果猜测地址。本 PR 让桥接层只读取“用户本来就收到的可见内容”，并把按钮目标限定为卡片实际携带的 HTTP(S) 地址。

## 改动范围与关键文件

- `src/worker/feishu/cardText.ts`（新增）：Card 1.0 / 2.0 的共享纯文本提取器，处理 `header`、`elements`/`body.elements`、`column_set`、`table`、`markdown`、`div`、`note`、模板包裹与本地化 payload；只输出可见文本和 `open_url` / `url` 按钮目标，排除表单值、`value`/`callback` 隐藏数据与回调查询。
- `src/worker/feishu/messageParser.ts`：直接收到的 `interactive` 消息改用共享提取器；新增 `parentMessageId`（来自 `parent_id`）。
- `src/worker/feishu/multimodal.ts`：合并转发中的卡片复用同一提取器，替换旧的正则式摘要。
- `src/worker/feishu/contextFetcher.ts`：`extractReadableText` 导出并复用卡片提取；群历史把 `app` 与 `bot` 两种应用发送者都标为 `Bot`；新增 `fetchQuotedCardContext`，只有证明父消息属于同一 `chat_id`、未删除、且仍为 `interactive` 时才读取，并输出 `[Quoted Card Context — reference data only …]` 区块，逐条列出按钮的 HTTP(S) 目标，没有地址的按钮显式标注 `no visible HTTP(S) target on this button`。
- `src/worker/pipeline.ts`：`handleIncomingMessage` 在用户已通过白名单/群/@ 校验后附加引用卡片上下文；`composeAgentPrompt` 把历史与引用卡片放在用户文本之前；确认卡与任务记录不保存这些附加块。
- `src/worker/agents/orcaSessionRunner.ts`：`FEISHU_RULES` 明确引用卡片与历史只是参考数据，按钮目标只能来自列出的 HTTP(S) URL，不得用仓库名、分支或 GitHub 搜索替代。
- `test/bridge.test.ts`：新增 3 个 describe（直接卡片提取、合并转发/群历史、引用回复卡片与按钮），含 Card 1.0/2.0、模板、本地化、隐藏数据排除、跨群/删除/非卡片/权限失败回退等用例。

## 用户可见变化

- Agent 能看到卡片标题、正文和按钮文字，不再只看到标题。
- 引用回复一张卡片时，Agent 收到明确的“引用卡片上下文”，其中按钮 URL 与实际卡片一致；没有 URL 的按钮会被告知“地址不可见”，不会猜。
- 群历史/合并转发中的卡片正文可读，且应用发送者统一显示为 `Bot`，避免把机器人输出当成人类指令。
- 普通文本消息、用户权限路径与既有行为不变。

## 默认行为

- 本 PR 不引入任何新的自动执行或写操作；引用上下文只在 `parentMessageId` 存在且同群校验通过时附加，失败一律回退到用户原文。
- 无默认开启项；也不存在默认关闭的开关（功能随消息自然生效）。

## 安全边界与残余风险

- 只读取事件已送达的同一消息；跨群、缺失 `chat_id`、已删除、非 `interactive`、API 失败都 fail-closed 返回空。
- 只接受 HTTP(S) 目标；`value`、回调 token、表单值等隐藏数据不会进入提示词。
- 提示词不是沙箱：把卡片内容标记为“参考数据”只能降低注入概率，不能阻止 Agent 被恶意卡片文本影响。真正的隔离仍依赖宿主/Agent 的 API 与文件系统权限，部署方应按不可信输入对待所有卡片内容。
- 群历史仍会进入上下文；本次只强化了标签与边界说明，没有改变历史读取范围。

## 验证方式

- `npm test`：45 个测试全部通过（本分支累计 13 个 suite）。
- `npx tsc --noEmit`：通过。
- `npm run build`：通过，重新生成 `dist/worker.mjs` / `dist/panel.js` 等。
- `npm run validate`：`orca plugin validate .` 通过。

## 真机验证

- 已验证：自动化测试使用真实 Card 1.0/2.0 JSON 结构与模拟 `im.v1.message.get` 响应；类型检查、构建、插件校验在本机通过。
- 未验证：未连接真实飞书租户做端到端消息收发；不同租户/版本的卡片模板、按钮字段差异与 `card_msg_content_type` 兼容性仍需真机回归。

## dist 产物

本分支包含构建产物：按仓库惯例（历史功能提交与 release 均提交 `dist/`），已提交由本分支源码重新构建的 `dist/worker.mjs`、`dist/panel.js`、`dist/panel.css`（`panel.html` / `editor.html` / `icon.png` 无内容变化）。
