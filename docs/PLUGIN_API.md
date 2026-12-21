# Feishu Connector 插件开发接口文档

插件是在 Worker 进程中直接执行的单文件 ESM 模块，用来扩展飞书消息鉴权、斜杠命令、多模态后处理、动态 Agent/模型路由、流式进度监听、自定义交互卡片与按钮回调，以及全生命周期事件审计。

外部插件目录：

```text
~/.feishu-connector/plugins/<plugin-name>.mjs
```

也可以在面板的「插件」页通过本地文件路径或粘贴源码导入。导入成功后，还需要为目标 Bot 单独启用并保存配置。

> 安全提示：插件没有沙箱，会以 Feishu Connector Worker 的本机权限运行。模块导入时，顶层代码会立即执行；插件可读写本机文件、访问网络，并通过 `ctx.exec` 启动本机命令。只安装你信任且审查过的源码。`password` 配置仅在界面掩码显示，不是加密密钥保险箱；`ctx.sendFile` / `ctx.sendImage` 会受敏感凭据路径黑名单与单句柄防符号链接校验保护。

## 1. 官方内置插件

当前有 4 个官方内置插件。它们默认关闭，只能禁用，不能卸载，且外部插件不能占用它们的 `meta.id`。

### 1.1 自定义斜杠命令（`slash-custom`）

按行配置简单的 `/命令`，无需编写插件代码：

```text
/ping => 🏓 pong!
/review -> 请审查以下内容，重点关注边界条件与潜在 Bug：{{args}}
```

- `=>`：直接回复并拦截，后续插件和 Agent 不再处理。
- `->`：把 `{{args}}` 替换成命令参数，将展开后的文本继续交给 Agent。
- 可配置放行给 Agent 前是否先发送提示消息。

### 1.2 审批卡隐藏工作目录（`approval-card-privacy`）

控制确认卡是否显示本地工作区、工作目录和模型信息。

- 默认配置 `showWorkingDirectory: false`，卡片直接从任务正文开始。
- 同时影响待审批卡以及批准、拒绝后的卡片展示，不改变实际工作目录或执行参数。

### 1.3 群聊回复位置（`group-reply-position`）

控制普通群聊中「顶层 @ 机器人」时，审批卡和最终结果发到哪里。

- 默认配置 `position: 'thread'`：在原消息的话题中回复。
- `position: 'group'`：直接在群里回复，并引用原提问（已有话题与私聊保持不变）。

### 1.4 可信来源通知（`trusted-source-notification`）

在普通用户消息解析前校验其他飞书机器人发送的 PR 通知，按结构化事件字段核实发送者与群范围，不修改 Agent 白名单。

## 2. 交给 AI 生成插件时的任务说明

建议把本文件一并提供给 AI，并附上下面的约束：

```text
请为 Feishu Connector 编写一个单文件 ESM 插件（.mjs）。

要求：
1. 只导出一个 `export default { meta, ...hooks }` 对象，不使用项目内私有模块。
2. `meta.id` 使用 2–64 位 [a-zA-Z0-9._-]，不能与内置插件 ID 冲突；明确填写 name、version、author、description、docs、category、defaultEnabled、commands、configSchema。
3. 外部插件默认设置 `defaultEnabled: false`，由用户为每个 Bot 手动启用。
4. 只实现需求真正需要的 Hook；不要手写 `meta.hooks`，宿主会从实际导出的函数自动识别。
5. 如果注册了定时器、HTTP 连接或外部资源，实现 `onLoad` / `onUnload` 以在插件重载、卸载或 Worker 退出时干净释放。
6. `commands` 只用于界面展示；`onCommand` 内必须判断小写 `ctx.command`，不匹配时返回 `{ action: 'pass' }`。
7. 对 `ctx.config`、消息文本、命令参数、卡片回调载荷和 storage 数据做类型与空值检查。
8. 并发计数或读写状态优先使用原子方法 `ctx.storage.update(key, updater)`。
9. 只有确实需要处理原始应用/机器人事件时才使用 `beforeMessageParse`；普通用户事件必须返回 `{ action: 'pass' }`。
10. 自定义卡片按钮 `action.value.action` 不要使用宿主保留前缀/名称（`approve`、`reject`、`followup`、`fab_*`）；`onCardAction` 必须在 3 秒内返回 `{ handled: true, toast?, toastType?, card? }`，耗时任务用 `ctx.dispatchPrompt(...)` 或异步后台处理。
11. 不拼接 shell 命令。执行 CLI 必须使用 `ctx.exec(command, args, options)`，命令和参数分开传入，并限制超时。
12. 不记录 token、密码、完整隐私消息或本机敏感路径；返回完整可导入源码并说明使用的 Hook、安全边界与验证步骤。
```

## 3. 最小可运行插件

```js
export default {
  meta: {
    id: 'hello-command',
    name: 'Hello 命令',
    version: '1.0.0',
    author: 'Community',
    description: '响应 /hello 命令并原子累计调用次数。',
    docs: '启用后发送 `/hello 名字`。',
    category: 'command',
    defaultEnabled: false,
    commands: ['hello'],
    configSchema: []
  },

  async onCommand(ctx) {
    if (ctx.command !== 'hello') return { action: 'pass' }
    const name = ctx.args.trim() || '世界'
    const count = await ctx.storage.update(`${ctx.bot.id}:count`, (prev) =>
      typeof prev === 'number' && Number.isFinite(prev) ? prev + 1 : 1
    )
    return { action: 'handled', reply: `你好，${name}！（第 ${count} 次调用）` }
  }
}
```

## 4. `meta` 元数据

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 必填。2–64 位，只能包含字母、数字、`.`、`_`、`-`；也是配置和持久化存储的命名空间。 |
| `name` | `string` | 必填。插件显示名称。 |
| `nameEn` | `string?` | 英文名称。 |
| `version` | `string?` | 默认 `1.0.0`。 |
| `author` | `string?` | 默认 `Community`。 |
| `description` / `descriptionEn` | `string?` | 中英文简介。 |
| `docs` / `docsEn` | `string?` | 插件卡片内折叠显示的 Markdown 使用说明。 |
| `i18n` | `Record<string, LocalePack>?` | 多语言名称、简介和字段文案。 |
| `category` | `string?` | `command`、`context`、`postprocess`、`event` 或 `presentation`；默认 `command`。 |
| `defaultEnabled` | `boolean?` | 没有 Bot 级设置时是否启用；外部插件强烈建议显式设为 `false`。 |
| `commands` | `string[]?` | 仅用于界面展示，不会自动注册或过滤命令。 |
| `configSchema` | `Field[]?` | 声明式配置表单，默认 `[]`。 |

宿主生成字段：`builtin`、`sourcePath`、`hooks`（手写 `meta.hooks` 会被忽略）。外部插件若与官方内置插件 `id` 冲突会被拒绝加载；多个外部文件若共用同一 `id`，后发现的重复文件会被跳过并写入告警日志。

## 5. 全部 18 个 Hook 与真实执行顺序

同一个 Hook 中，官方内置插件先运行，外部插件随后按文件名升序运行。Hook 抛出的异常会被捕获并记录日志，不会导致 Worker 崩溃。

### 5.1 插件生命周期

```text
插件加载 / 热重载 → onLoad(ctx)
插件重载替换 / 卸载 / Worker 退出 → onUnload(ctx)
```

### 5.2 消息与 Agent 主链路

```text
beforeMessageParse（原始 im.message.receive_v1 事件；早于用户解析器）
→ 用户消息解析
→ 默认触发规则 / 黑白名单 / @ 检查
→ onAccessCheck（动态鉴权 / 限流；显式黑名单不可被放行）
→ resolveReplyTarget（决定回复在话题还是群聊）
→ 内置 /new、/stop、/status、/help（命中后直接响应并触发 command.builtin 事件）
→ onMessage（原始文本与附件数量）
→ onCommand（自定义 /命令）
→ 多模态解析（语音转文字、图片/文件下载、合并转发、飞书云文档展开）
→ afterEnrich（读取本地附件路径、ASR 文本与文档摘要，可拦截或追加上下文）
→ 抓取近期会话历史与引用消息
→ beforePrompt（最终用户提示词拼装前修改或中止）
→ resolveAgentRoute（按轮动态路由 Agent、模型、工作区、cwd、systemPrompt、safetyMode、timeoutSec）
→ beforeConfirm（仅 safetyMode === 'confirm' 需要审批卡时）
→ Agent 执行（期间节流触发 onAgentStream）
→ afterReply（改写正文、追加消息或 suppress 抑制默认回复）
→ beforeBuildCard（卡片发送前定制标题、正文、Footer、追问气泡与自定义交互按钮 extraElements）
→ 发送飞书回复
→ afterSend（归档、审计、拿到 sentMessageId）
→ onError（仅 Agent 执行失败或异常时）
```

### 5.3 异步交互与全局事件

- `onCardAction`：用户点击卡片上的自定义按钮、下拉菜单或提交 Card 2.0 表单时触发。
- `onEvent`：Bot 连接/断连/报错、消息撤回、消息被过滤、内置命令、审批流转、任务开始/完成/失败/取消、Orca 会话状态变化时异步触发。

## 6. 通用 `ctx`（`PluginBaseContext`）

除早期/独立上下文 Hook（`onLoad`、`onUnload`、`beforeMessageParse`、`onAccessCheck`、`onCardAction`、`onEvent`）外，其余 12 个消息与 Agent 链路 Hook 均包含以下完整基础上下文：

| 字段 / 方法 | 说明 |
| --- | --- |
| `ctx.locale` | `'zh'` 或 `'en'`（Worker 宿主环境语言）。 |
| `ctx.bot` / `ctx.stats` / `ctx.runtime` | 当前 Bot 配置、统计数据、连接与并发状态。 |
| `ctx.sessionKey` | 当前会话隔离 Key。 |
| `ctx.chatId` / `ctx.chatType` / `ctx.threadId?` | 飞书会话 ID、类型（`p2p` / `group` / `topic`）与话题 ID。 |
| `ctx.senderOpenId?` / `ctx.messageId` | 发送者 `open_id` 与触发消息 ID。 |
| `ctx.config` | `configSchema` 默认值与该 Bot 已保存配置的浅合并结果。 |
| `await ctx.reply(text)` | 按当前回复目标（引用/话题）发送纯文本。 |
| `await ctx.sendMarkdownCard(title, md, footer?)` | 按当前回复目标发送标准 Markdown 卡片。 |
| `await ctx.sendCard(card)` | 按当前回复目标发送完整飞书 Card JSON（支持 Card 2.0 按钮/表单回调）。 |
| `await ctx.patchCard(messageId, card)` | 原地更新指定消息 ID 的飞书卡片内容。 |
| `await ctx.sendMessage(chatId, text)` | 主动向任意目标 `chat_id` 发送文本。 |
| `await ctx.addReaction(emojiType, messageId?)` | 给消息贴表情回应（如 `'DONE'`、`'THUMBSUP'`），返回 `reactionId`。 |
| `await ctx.removeReaction(reactionId, messageId?)` | 移除指定表情回应。 |
| `await ctx.sendFile(filePath, fileName?, chatId?)` | 发送本机普通文件到飞书（自动拦截敏感凭据路径并校验单句柄防 TOCTOU）。 |
| `await ctx.sendImage(filePath, chatId?)` | 上传并发送本机图片到飞书（同样经过安全路径与单句柄校验）。 |
| `ctx.storage` | 带插件级互斥锁与原子重命名的 JSON 存储（`get`/`set`/`update`/`delete`/`keys`/`getAll`/`clear`）。 |
| `await ctx.exec(command, args, options?)` | 无 shell 的安全子进程执行接口。 |
| `ctx.log(level, message)` | 写入带 `[plugin:<id>]` 前缀的日志（`info` / `warn` / `error`）。 |

## 7. Hook 详细参考

### 7.1 `onLoad(ctx)` 与 `onUnload(ctx)`

生命周期 Hook，用于初始化缓存、检查环境，或在插件重载/卸载/进程退出时清理定时器与连接。

- 上下文：`{ locale, pluginId, storage, exec, log }`。

### 7.2 `beforeMessageParse(ctx)`

在 `im.message.receive_v1` 原始事件进入用户消息解析器之前运行。

- 上下文：`{ locale, bot, rawEvent, config, storage, fetchCardContent(chatId, messageId), log }`。
- 返回：`{ action: 'pass' } | { action: 'handled' } | void`。普通用户事件必须返回 `pass`。

### 7.3 `onAccessCheck(ctx)`

在默认黑白名单与群聊 `@` 规则计算后运行，用于实现自定义 RBAC、动态值班表或按人/群限流。

- 上下文：`{ locale, bot, config, chatId, chatType, threadId?, senderOpenId?, messageId, mentionedBot, rawText, messageType, defaultAllowed, defaultReason?, isExplicitDeny, reply, storage, log }`。
- 返回：
  - `{ action: 'pass' } | void`：保持当前判定。
  - `{ action: 'deny', reason?, reply? }`：拒绝处理该消息（可选回复提示），并触发 `message.filtered` 事件。
  - `{ action: 'allow' }`：动态放行原本因未在白名单或未 `@` 而被忽略的消息。**安全边界**：若发送者或群命中了显式黑名单（`isExplicitDeny === true`），`allow` 会被宿主忽略并记录告警。

### 7.4 `resolveReplyTarget(ctx)`

决定后续审批卡、流式卡片和最终结果是否发在话题内。

- 附加字段：`sourceChatType`、`effectiveChatType`、`isTopLevelGroupMention`、`replyInThread`、`replyToMessageId?`。
- 返回：`{ replyInThread?, replyToMessageId? } | void`。

### 7.5 `onMessage(ctx)` 与 `onCommand(ctx)`

- `onMessage` 附加字段：`rawText`、`messageType`、`attachmentCount`（此时尚未下载多模态附件）。
- `onCommand` 附加字段：`command`（小写不含 `/`）、`args`、`rawText`。内置 `/new`、`/stop`、`/status`、`/help` 已在此前处理。
- 共用返回协议：
  - `{ action: 'pass' }`
  - `{ action: 'handled', reply?, card? }`：直接响应并结束入站链路，不调用 Agent。
  - `{ action: 'continue', reply?, card?, modifiedText?, extraContext? }`：改写文本或附加前置上下文后继续。

### 7.6 `afterEnrich(ctx)`

多模态解析（语音 ASR、图片/文件下载、合并转发、飞书文档读取）完成后运行，适合做 OCR 预处理、文件类型校验或语音指令增强。

- 附加字段：`rawText`、`promptText`、`voiceTranscript?`、`downloadedImages: string[]`、`downloadedFiles: string[]`、`docImages: string[]`、`docCount`、`mergedCount?`、`warnings: string[]`。
- 返回：
  - `{ action: 'pass' } | void`
  - `{ action: 'handled', reply?, card? }`：直接拦截并结束。
  - `{ action: 'continue', promptText?, extraContext?, reply?, card? }`：替换解析后的 `promptText` 或追加上下文。

### 7.7 `beforePrompt(ctx)`

近期聊天历史和引用消息拉取完成后、进入 Agent 调度前运行。

- 附加字段：`prompt`、`recentChatContext?`、`quotedMessageContext?`。
- 返回：`{ prompt?, extraContext?, abort?, reply?, card? } | void`。

### 7.8 `resolveAgentRoute(ctx)`

在创建审批卡和启动 Agent 前运行，允许**按轮动态覆盖**本次执行的 Agent、模型、工作目录、系统提示词、审批级别和超时，而不会污染持久化的 `BotConfig`（例如：简单只读查询自动切轻量模型并免除 `confirm` 审批；代码仓库关键词自动切对应 `cwd`）。

- 附加字段：`prompt`、`agentId`、`model?`、`workspaceId?`、`cwd`、`systemPrompt`、`safetyMode`、`replyFormat`、`timeoutSec`。
- 返回：`{ agentId?, model?, workspaceId?, cwd?, systemPrompt?, appendSystemPrompt?, safetyMode?, timeoutSec? } | void`。

### 7.9 `beforeConfirm(ctx)`

仅当本轮最终 `safetyMode === 'confirm'` 需要用户点击确认卡时运行。

- 附加字段：`agentName`、`workspaceName?`、`workspaceId?`、`cwd`、`promptPreview`、`model?`、`replyInThread`、`isTopLevelGroupMention`。
- 返回：`{ agentName?, workspaceName?, cwd?, showWorkspace?, card? } | void`。

### 7.10 `onAgentStream(ctx)`

Agent 执行期间异步节流触发（每当工具步骤数变化或间隔 ≥ 1.2 秒），用于监控长耗时任务、同步外部进度看板或统计工具调用。

- 附加字段：`prompt`、`textPreview`（前 600 字符预览）、`steps`（工具执行步骤列表）、`processNotes`、`elapsedMs`。

### 7.11 `afterReply(ctx)`

Agent 执行完毕、默认飞书回复发送前运行。

- 附加字段：`prompt`、`replyText`、`ok`、`durationMs`。
- 返回：`{ replyText?, suppress?, extraReply?, extraCard? } | void`。
- 当设置 `suppress: true` 时，若先前已发出流式占位卡片，宿主会自动尝试撤回该占位卡或将其收敛为完成态，不会残留“思考与执行中…”悬空卡片。

### 7.12 `beforeBuildCard(ctx)`

当本轮采用卡片模式（含流式卡片最终收敛与普通卡片回复）且未被 `suppress` 时，在生成最终 Card 2.0 JSON 前运行。插件可以直接在宿主默认回复卡底部追加**自定义交互按钮、折叠面板或表单**，无需自己手拼整张卡片！

- 附加字段：`prompt`、`title`、`body`、`status`（`'done' | 'error'`）、`footer?`、`suggestions: string[]`、`extraElements: Record<string, unknown>[]`。
- 返回：`{ title?, body?, footer?: string | null, suggestions?, extraElements? } | void`。
  - `footer: null` 可在单轮隐藏底部模型与耗时行。
  - `suggestions` 可增删改追问快捷项（自动同步群聊卡片按钮与私聊快捷气泡）。
  - `extraElements` 为合法的飞书 Card 2.0 组件数组（如 `button`、`column_set`、`collapsible_panel`、`form`），按钮点击会进入 `onCardAction`。

### 7.13 `afterSend(ctx)` 与 `onError(ctx)`

- `afterSend`：发送完成后异步触发，附加字段：`prompt`、`replyText`、`ok`、`durationMs`、`sentMessageId?`。
- `onError`：Agent 返回失败或执行抛错时异步触发，附加字段：`prompt`、`error`、`durationMs`。

### 7.14 `onCardAction(ctx)`（自定义交互卡片回调）

当用户点击飞书交互卡片上的非保留组件（按钮、下拉单选、Card 2.0 表单提交）时触发。宿主保留 action（`approve`、`reject`、`fab_*`）仍由宿主直接处理；`followup` 若插件未返回 `handled: true` 则回退宿主默认追问逻辑。

- 上下文：
  - `locale`、`bot`、`config`、`storage`、`exec`、`log`
  - `action`：`action.value.action` 字符串（若未填则为 `'custom'`）
  - `actionValue`：按钮绑定的完整 `action.value` 对象
  - `selectedOption?`：下拉组件选中的值
  - `formValue?`：Card 2.0 `<form>` 提交的键值对象
  - `actionTag?` / `actionName?`：触发组件的 `tag` 与 `name`
  - `operatorOpenId?` / `openMessageId?` / `openChatId?`：点击者 `open_id`、所在卡片 `message_id` 与会话 `chat_id`
  - `sendMessage(chatId, text)` / `sendCard(chatId, card)` / `sendMarkdownCard(chatId, title, md, footer?)` / `patchCard(messageId, card)`
  - `dispatchPrompt({ chatId, chatType?, threadId?, replyToMessageId?, prompt })`：直接由按钮点击异步发起一轮新的 Orca Agent 任务（不阻塞飞书 3 秒回调限制）
- 返回：`{ handled: true, toast?: string, toastType?: 'info' | 'success' | 'warning' | 'error', card?: Record<string, unknown> } | { handled?: false } | void`。
  - 返回 `card` 可在飞书 3 秒回调响应中原地刷新被点击的卡片。

### 7.15 `onEvent(ctx)`（全生命周期事件总线）

订阅 Bridge 与 Orca 会话状态事件，异步触发：

- 支持的 `ctx.event`：
  - 连接态：`bot.connected`、`bot.disconnected`、`bot.error`
  - 消息与指令：`message.recalled`、`message.filtered`、`command.builtin`
  - 审批流：`confirm.requested`、`confirm.approved`、`confirm.rejected`、`confirm.expired`
  - 任务流：`task.started`、`task.completed`、`task.failed`、`task.cancelled`
  - Orca 状态：`orca.status.changed`
- 上下文：`{ locale, bot, event, payload, config, storage, exec, sendMessage?, sendCard?, sendMarkdownCard?, log }`。

## 8. 自定义卡片按钮与回调完整示例

下面演示用 `beforeBuildCard` 在每条成功回复卡片底部追加「👍 有帮助」和「🔄 让 Agent 精简重写」按钮，并在 `onCardAction` 中处理点击：

```js
export default {
  meta: {
    id: 'reply-feedback-actions',
    name: '回复反馈与一键精简',
    version: '1.0.0',
    author: 'Community',
    description: '在回复卡片底部附加点赞统计与一键精简按钮。',
    category: 'presentation',
    defaultEnabled: false,
    configSchema: []
  },

  beforeBuildCard(ctx) {
    if (ctx.status !== 'done') return
    return {
      extraElements: [
        { tag: 'hr' },
        {
          tag: 'column_set',
          horizontal_spacing: '8px',
          columns: [
            {
              tag: 'column',
              width: 'auto',
              elements: [
                {
                  tag: 'button',
                  type: 'default',
                  size: 'small',
                  text: { tag: 'plain_text', content: '👍 有帮助' },
                  behaviors: [
                    {
                      type: 'callback',
                      value: {
                        action: 'feedback_like',
                        botId: ctx.bot.id,
                        chatId: ctx.chatId
                      }
                    }
                  ]
                }
              ]
            },
            {
              tag: 'column',
              width: 'auto',
              elements: [
                {
                  tag: 'button',
                  type: 'primary',
                  size: 'small',
                  text: { tag: 'plain_text', content: '🔄 精简为 3 要点' },
                  behaviors: [
                    {
                      type: 'callback',
                      value: {
                        action: 'rewrite_concise',
                        botId: ctx.bot.id,
                        chatId: ctx.chatId,
                        chatType: ctx.chatType,
                        ...(ctx.threadId ? { threadId: ctx.threadId } : {})
                      }
                    }
                  ]
                }
              ]
            }
          ]
        }
      ]
    }
  },

  async onCardAction(ctx) {
    if (ctx.action === 'feedback_like') {
      const likes = await ctx.storage.update(`${ctx.bot.id}:likes`, (n) =>
        typeof n === 'number' ? n + 1 : 1
      )
      return {
        handled: true,
        toastType: 'success',
        toast: `感谢反馈！累计收到 ${likes} 次点赞`
      }
    }

    if (ctx.action === 'rewrite_concise') {
      const chatId = typeof ctx.actionValue.chatId === 'string' ? ctx.actionValue.chatId : ctx.openChatId
      if (!chatId) return { handled: true, toastType: 'warning', toast: '缺少会话 ID' }
      await ctx.dispatchPrompt({
        chatId,
        chatType:
          ctx.actionValue.chatType === 'group' || ctx.actionValue.chatType === 'topic'
            ? ctx.actionValue.chatType
            : 'p2p',
        ...(typeof ctx.actionValue.threadId === 'string' ? { threadId: ctx.actionValue.threadId } : {}),
        ...(ctx.openMessageId ? { replyToMessageId: ctx.openMessageId } : {}),
        prompt: '请把你上一条回复提炼成不超过 3 条核心要点。'
      })
      return {
        handled: true,
        toastType: 'info',
        toast: '已提交精简请求，正在生成…'
      }
    }
  }
}
```

> 提示：在多机器人环境下，建议在按钮 `value` 中带上 `botId: ctx.bot.id`，以便 `FeishuBotManager` 精确路由到所属 Bot 实例（若省略则路由到收到该回调连接的当前 Bot）。

## 9. `configSchema` 声明式配置

| `type` | 值 / UI | 常用属性 |
| --- | --- | --- |
| `boolean` | 布尔开关 | `defaultValue` |
| `string` | 单行文本 | `placeholder`、`defaultValue` |
| `password` | 掩码单行文本 | `placeholder`、`defaultValue`；仅遮挡显示，不加密 |
| `number` | 数字输入 | `min`、`max`、`defaultValue` |
| `select` | 下拉单选 | `options: [{ value, label, labelEn? }]` |
| `radio` | 单选按钮组 | `options: [{ value, label, labelEn? }]` |
| `textarea` | 多行文本 | `placeholder`、`defaultValue` |
| `tags` | 字符串数组 | `placeholder`、`defaultValue: string[]` |
| `chat-picker` | 多个 `chat_id` + 当前 Bot 群选择器 | `placeholder`、`defaultValue: string[]` |
| `kv` | 字符串键值表 | `defaultValue: Record<string, string>` |
| `notice` | 只读说明 | `label`、`description` |
| `divider` | 只读分组标题 | `label` |

所有字段均支持 `key`、`label`、`labelEn`、`description`、`descriptionEn` 以及条件展示 `visibleWhen: { key, equals }`。

## 10. 存储、CLI 与并发安全

### `ctx.storage`

- 存储文件位于 `~/.feishu-connector/plugin-data/<pluginId>.json`，按插件 ID 隔离；同一插件下的多个 Bot 如需隔离请使用 `${ctx.bot.id}:key`。
- 内置**插件级异步互斥队列 + `.tmp` 原子重命名**，不会产生文件写坏。
- 支持方法：
  - `await ctx.storage.get(key)`
  - `await ctx.storage.set(key, value)`
  - `await ctx.storage.update(key, (prev) => nextValue)`：**原子读-改-写**（返回 `undefined` 则删除该 key），高并发计数或追加列表请优先使用它！
  - `await ctx.storage.delete(key)`
  - `await ctx.storage.keys()` / `await ctx.storage.getAll()` / `await ctx.storage.clear()`

### `ctx.exec`

```js
const result = await ctx.exec('git', ['status', '--short'], {
  cwd: ctx.bot.cwd,
  timeoutMs: 5000
})
```

- 不经过 shell，命令与参数数组必须分开传入；默认超时 8000ms（范围 500–30000ms）。
- 返回 `{ stdout, stderr, exitCode }`。切勿将未经校验的用户输入作为可执行程序名或危险参数。

## 11. AI 生成代码审查清单

- [ ] 单文件无混淆源码，无远程下载执行或可疑顶层副作用。
- [ ] `meta.id` 合法且不与内置插件或其他外部插件冲突；`defaultEnabled` 为 `false`。
- [ ] 若创建了定时器或后台连接，已在 `onUnload` 中清理。
- [ ] `onCommand` 对未匹配命令返回 `{ action: 'pass' }`；`beforeMessageParse` 对普通用户事件返回 `{ action: 'pass' }`。
- [ ] 自定义卡片按钮未使用 `approve`、`reject`、`followup`、`fab_*` 等宿主保留动作名，并在 `value` 中附带 `botId: ctx.bot.id`。
- [ ] 并发状态修改使用 `ctx.storage.update(key, updater)`。
- [ ] `ctx.exec` 无 shell 拼接，且设置了合理超时；日志中不打印任何密钥或隐私原文。
