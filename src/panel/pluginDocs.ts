export const PLUGIN_STARTER_TEMPLATE = `export default {
  meta: {
    id: 'my-custom-plugin',
    name: '自定义示例插件',
    version: '1.0.0',
    author: 'Community',
    description: '演示安全的斜杠命令拦截、消息增强与原子持久化存储。',
    docs: '启用后发送 /hello 名字。关闭“交给 Agent”时直接回复；开启时继续交给 Agent。',
    category: 'command',
    defaultEnabled: false,
    commands: ['hello'],
    configSchema: [
      {
        key: 'greeting',
        label: '打招呼前缀',
        type: 'string',
        defaultValue: '你好'
      },
      {
        key: 'continueToAgent',
        label: '交给 Agent 继续处理',
        type: 'boolean',
        defaultValue: false
      }
    ]
  },

  async onCommand(ctx) {
    if (ctx.command !== 'hello') return { action: 'pass' }

    const prefix =
      typeof ctx.config.greeting === 'string' && ctx.config.greeting.trim()
        ? ctx.config.greeting.trim()
        : '你好'
    const target = ctx.args.trim() || '世界'
    const storageKey = ctx.bot.id + ':count'
    const count = await ctx.storage.update(storageKey, (prev) =>
      typeof prev === 'number' && Number.isFinite(prev) ? prev + 1 : 1
    )

    if (ctx.config.continueToAgent === true) {
      return {
        action: 'continue',
        reply: '已触发 /hello，正在交给 Agent 处理…',
        modifiedText: '请用自然、简短的语气对 ' + target + ' 说：' + prefix
      }
    }

    return {
      action: 'handled',
      reply: prefix + '，' + target + '！这是当前 Bot 的第 ' + count + ' 次问候。'
    }
  }
}
`

export const PLUGIN_STARTER_TEMPLATE_EN = `export default {
  meta: {
    id: 'my-custom-plugin',
    name: 'My Custom Plugin',
    version: '1.0.0',
    author: 'Community',
    description: 'Demonstrates safe slash-command interception, prompt enhancement, and atomic storage.',
    docs: 'Enable the plugin, then send /hello Name. It can reply directly or continue to the Agent.',
    category: 'command',
    defaultEnabled: false,
    commands: ['hello'],
    i18n: {
      zh: {
        name: '自定义示例插件',
        description: '演示安全的斜杠命令拦截、消息增强与原子持久化存储。',
        fields: {
          greeting: { label: '打招呼前缀' },
          continueToAgent: { label: '交给 Agent 继续处理' }
        }
      }
    },
    configSchema: [
      {
        key: 'greeting',
        label: 'Greeting prefix',
        type: 'string',
        defaultValue: 'Hello'
      },
      {
        key: 'continueToAgent',
        label: 'Continue to Agent',
        type: 'boolean',
        defaultValue: false
      }
    ]
  },

  async onCommand(ctx) {
    if (ctx.command !== 'hello') return { action: 'pass' }

    const prefix =
      typeof ctx.config.greeting === 'string' && ctx.config.greeting.trim()
        ? ctx.config.greeting.trim()
        : 'Hello'
    const target = ctx.args.trim() || 'World'
    const storageKey = ctx.bot.id + ':count'
    const count = await ctx.storage.update(storageKey, (prev) =>
      typeof prev === 'number' && Number.isFinite(prev) ? prev + 1 : 1
    )

    if (ctx.config.continueToAgent === true) {
      return {
        action: 'continue',
        reply: 'Triggered /hello, forwarding to the Agent…',
        modifiedText: 'Greet ' + target + ' naturally and briefly using: ' + prefix
      }
    }

    return {
      action: 'handled',
      reply: prefix + ', ' + target + '! This is call #' + count + ' for this Bot.'
    }
  }
}
`

export const PLUGIN_API_DOC_MD = `# 插件开发接口文档

外部插件是运行在 Worker 进程里的单文件 ESM 模块，安装目录为：

\`\`\`text
~/.feishu-connector/plugins/<name>.mjs
\`\`\`

> 插件没有沙箱，导入时顶层代码会立即执行，并拥有 Worker 的本机权限。只导入可信源码。\`password\` 仅掩码显示，不是加密密钥存储。

## 一、官方内置插件

当前有 4 个官方插件，均默认关闭、不能卸载且外部插件不得占用相同 ID：

- **自定义斜杠命令（\`slash-custom\`）**：配置 \`/ping => pong\`（直接拦截回复）或 \`/review -> 审查：{{args}}\`（展开参数后交给 Agent）。
- **审批卡隐藏工作目录（\`approval-card-privacy\`）**：隐藏确认卡上的工作区、路径与模型展示。
- **群聊回复位置（\`group-reply-position\`）**：控制普通群顶层 @ 时在话题（\`thread\`）还是群聊直接引用（\`group\`）回复。
- **可信来源通知（\`trusted-source-notification\`）**：按结构化事件字段校验其他飞书机器人发送的 PR 通知。

## 二、让 AI 生成插件时的约束

把本页提供给 AI，并明确要求：

1. 生成单文件 \`.mjs\`，只导出 \`export default { meta, ...hooks }\`。
2. 外部插件显式设置 \`defaultEnabled: false\`，且 \`meta.id\` 不与内置插件冲突。
3. 只实现真正需要的 Hook；不要写 \`meta.hooks\`，宿主会自动从函数检测。
4. 若注册了定时器或连接，实现 \`onLoad\` / \`onUnload\` 确保热重载与退出时释放资源。
5. \`commands\` 只是展示元数据；\`onCommand\` 必须判断小写 \`ctx.command\`，不匹配时返回 \`{ action: 'pass' }\`。
6. 对配置、参数、卡片回调载荷和 storage 数据做类型与空值检查；并发更新使用 \`ctx.storage.update(key, updater)\`。
7. 只有处理原始应用/机器人事件时才使用 \`beforeMessageParse\`；普通用户事件必须返回 \`{ action: 'pass' }\`。
8. 自定义卡片按钮 \`value.action\` 不要占用宿主保留名（\`approve\`、\`reject\`、\`followup\`、\`fab_*\`），并建议在 \`value\` 中携带 \`botId: ctx.bot.id\`；\`onCardAction\` 需在 3 秒内返回，耗时任务调用 \`ctx.dispatchPrompt(...)\`。
9. CLI 必须使用 \`ctx.exec(command, args, options)\`，禁止拼接 shell 命令；不打印密钥或敏感路径。

## 三、最小示例

\`\`\`js
export default {
  meta: {
    id: 'hello-command',
    name: 'Hello 命令',
    description: '响应 /hello 并原子计数。',
    docs: '启用后发送 /hello 名字。',
    category: 'command',
    defaultEnabled: false,
    commands: ['hello'],
    configSchema: []
  },
  async onCommand(ctx) {
    if (ctx.command !== 'hello') return { action: 'pass' }
    const count = await ctx.storage.update(ctx.bot.id + ':count', (n) =>
      typeof n === 'number' ? n + 1 : 1
    )
    return {
      action: 'handled',
      reply: '你好，' + (ctx.args.trim() || '世界') + '！（第 ' + count + ' 次）'
    }
  }
}
\`\`\`

## 四、meta 字段

- \`id\`：必填；2–64 位，只能使用 \`[a-zA-Z0-9._-]\`，不得与内置插件或其他外部插件冲突。
- \`name\` / \`nameEn\`：必填中文名与可选英文名。
- \`version\` / \`author\`：默认 \`1.0.0\` 与 \`Community\`。
- \`description\` / \`descriptionEn\` / \`docs\` / \`docsEn\` / \`i18n\`：简介、Markdown 说明与多语言包。
- \`category\`：\`command\`、\`context\`、\`postprocess\`、\`event\`、\`presentation\`；默认 \`command\`。
- \`defaultEnabled\`：外部插件建议显式设为 \`false\`。
- \`commands\`：仅界面展示，不自动路由命令。
- \`configSchema\`：声明式配置表单（支持 \`boolean\`、\`string\`、\`password\`、\`number\`、\`select\`、\`radio\`、\`textarea\`、\`tags\`、\`chat-picker\`、\`kv\`、\`notice\`、\`divider\` 及 \`visibleWhen\`）。

## 五、全部 18 个 Hook 与执行顺序

\`\`\`text
[生命周期] onLoad（加载/重载） / onUnload（重载替换/卸载/进程退出）

[消息与 Agent 主链路]
beforeMessageParse（原始 im.message.receive_v1 事件）
→ 用户消息解析与默认黑白名单 / @ 检查
→ onAccessCheck（动态鉴权/限流；显式黑名单不可放行）
→ resolveReplyTarget（决定回复在话题还是群聊）
→ 内置 /new、/stop、/status、/help（触发 command.builtin 事件）
→ onMessage（原始文本与附件数）
→ onCommand（自定义 /命令）
→ 多模态解析（语音 ASR、图片/文件下载、合并转发、飞书云文档读取）
→ afterEnrich（检查或改写多模态解析结果与本地文件路径）
→ 拉取近期聊天上下文与引用消息
→ beforePrompt（拿到 prompt、recentChatContext、quotedMessageContext）
→ resolveAgentRoute（按轮动态覆盖 agentId、model、workspaceId、cwd、systemPrompt、safetyMode、timeoutSec）
→ beforeConfirm（仅 safetyMode === 'confirm' 时定制确认卡）
→ Agent 执行（期间节流触发 onAgentStream）
→ afterReply（改写正文、额外发消息或 suppress 抑制默认发送）
→ beforeBuildCard（定制回复卡标题/正文/Footer/追问项，或通过 extraElements 注入自定义交互按钮/表单）
→ 发送飞书回复
→ afterSend（归档统计、读取 sentMessageId）
→ onError（仅 Agent 执行失败或抛错时）

[异步交互与事件总线]
onCardAction（自定义卡片按钮、下拉菜单与表单回调）
onEvent（连接状态、撤回、过滤、审批、任务生命周期与 Orca 状态事件）
\`\`\`

官方内置插件先运行，外部插件按文件名升序运行。

## 六、通用 ctx（PluginBaseContext）

除 \`onLoad\`、\`onUnload\`、\`beforeMessageParse\`、\`onAccessCheck\`、\`onCardAction\`、\`onEvent\` 使用各自精简上下文外，其余 12 个链路 Hook 均提供：

- \`locale\`、\`bot\`、\`stats\`、\`runtime\`、\`config\`
- \`sessionKey\`、\`chatId\`、\`chatType\`、\`threadId?\`、\`senderOpenId?\`、\`messageId\`
- \`reply(text)\` / \`sendMarkdownCard(title, md, footer?)\` / \`sendCard(card)\` / \`patchCard(messageId, card)\` / \`sendMessage(chatId, text)\`
- \`addReaction(emojiType, messageId?)\` / \`removeReaction(reactionId, messageId?)\`
- \`sendFile(filePath, fileName?, chatId?)\` / \`sendImage(filePath, chatId?)\`（内置敏感凭据路径拦截与单句柄防 TOCTOU 校验）
- \`storage\`：\`get\`、\`set\`、\`update(key, updater)\`（原子读改写）、\`delete\`、\`keys\`、\`getAll\`、\`clear\`
- \`exec(command, args, options?)\`：无 shell 的 CLI 执行（超时 500–30000ms）
- \`log(level, message)\`：写入 \`[plugin:<id>]\` 日志

## 七、关键 Hook 速查

- **\`onAccessCheck\`**：收到 \`defaultAllowed\`、\`defaultReason\`、\`isExplicitDeny\`；返回 \`{ action: 'allow' | 'deny' | 'pass', reason?, reply? }\`。
- **\`onMessage\` / \`onCommand\`**：返回 \`{ action: 'pass' }\`、\`{ action: 'handled', reply?, card? }\` 或 \`{ action: 'continue', reply?, card?, modifiedText?, extraContext? }\`。
- **\`afterEnrich\`**：收到 \`promptText\`、\`voiceTranscript?\`、\`downloadedImages\`、\`downloadedFiles\`、\`docImages\`、\`docCount\`、\`mergedCount?\`、\`warnings\`；返回 \`pass\`、\`handled\` 或 \`{ action: 'continue', promptText?, extraContext? }\`。
- **\`beforePrompt\`**：收到 \`prompt\`、\`recentChatContext?\`、\`quotedMessageContext?\`；返回 \`{ prompt?, extraContext?, abort?, reply?, card? }\`。
- **\`resolveAgentRoute\`**：返回 \`{ agentId?, model?, workspaceId?, cwd?, systemPrompt?, appendSystemPrompt?, safetyMode?, timeoutSec? }\`，仅对本轮生效。
- **\`onAgentStream\`**：流式进度回调，收到 \`textPreview\`、\`steps\`、\`processNotes\`、\`elapsedMs\`。
- **\`afterReply\`**：返回 \`{ replyText?, suppress?, extraReply?, extraCard? }\`（流式占位卡在 \`suppress: true\` 时会自动撤回或收敛关闭）。
- **\`beforeBuildCard\`**：返回 \`{ title?, body?, footer?: string | null, suggestions?, extraElements? }\`。可在 \`extraElements\` 中追加 Card 2.0 \`button\` / \`form\` 组件。
- **\`onCardAction\`**：收到 \`action\`、\`actionValue\`、\`selectedOption?\`、\`formValue?\`、\`operatorOpenId?\`、\`openMessageId?\`、\`openChatId?\` 及 \`patchCard\`、\`dispatchPrompt\`；返回 \`{ handled: true, toast?, toastType?, card? }\`。
- **\`onEvent\`**：监听 \`bot.connected\`、\`bot.disconnected\`、\`bot.error\`、\`message.recalled\`、\`message.filtered\`、\`command.builtin\`、\`confirm.requested\`、\`confirm.approved\`、\`confirm.rejected\`、\`confirm.expired\`、\`task.started\`、\`task.completed\`、\`task.failed\`、\`task.cancelled\`、\`orca.status.changed\`。
`

export const PLUGIN_API_DOC_MD_EN = `# Plugin SDK Documentation

External plugins are single-file ESM modules executed inside the Worker process under:

\`\`\`text
~/.feishu-connector/plugins/<name>.mjs
\`\`\`

> Plugins are not sandboxed. Top-level code runs immediately on import with the Worker's local privileges. Install reviewed, trusted source only. \`password\` fields mask the UI only and are not encrypted secret storage.

## 1. Official built-in plugins

Four official plugins ship built-in (disabled by default, non-removable, and protected against ID collisions):

- **Custom Slash Commands (\`slash-custom\`)**: \`/ping => pong\` (direct reply) or \`/review -> Review: {{args}}\` (expand & forward to Agent).
- **Approval Card Privacy (\`approval-card-privacy\`)**: Hides workspace, path, and model metadata on confirmation cards.
- **Group Reply Position (\`group-reply-position\`)**: Controls whether top-level group @mentions reply in \`thread\` or directly in \`group\`.
- **Trusted Source Notifications (\`trusted-source-notification\`)**: Verifies structured PR notifications sent by trusted Feishu bots.

## 2. Instructions for AI-generated plugins

Provide this guide to the AI and require it to:

1. Output a single \`.mjs\` file exporting \`export default { meta, ...hooks }\`.
2. Explicitly set \`defaultEnabled: false\` with a unique \`meta.id\` (\`[a-zA-Z0-9._-]{2,64}\`).
3. Implement only needed hooks; do not write \`meta.hooks\` (the host detects exported hook functions automatically).
4. Implement \`onLoad\` / \`onUnload\` if timers or background resources are allocated.
5. Check lowercase \`ctx.command\` inside \`onCommand\` and return \`{ action: 'pass' }\` when unmatched.
6. Validate \`ctx.config\`, arguments, card callback payloads, and stored values; use \`ctx.storage.update(key, updater)\` for concurrent state mutations.
7. Use \`beforeMessageParse\` only for raw bot/app events and return \`{ action: 'pass' }\` for normal user events.
8. Avoid reserved host card action names (\`approve\`, \`reject\`, \`followup\`, \`fab_*\`), include \`botId: ctx.bot.id\` in button \`value\` payloads, return from \`onCardAction\` within 3 seconds, and use \`ctx.dispatchPrompt(...)\` for follow-up Agent turns.
9. Use \`ctx.exec(command, args, options)\` without shell concatenation, and never log secrets or sensitive paths.

## 3. Minimal example

\`\`\`js
export default {
  meta: {
    id: 'hello-command',
    name: 'Hello Command',
    description: 'Handles /hello with an atomic counter.',
    docs: 'Enable it, then send /hello Name.',
    category: 'command',
    defaultEnabled: false,
    commands: ['hello'],
    configSchema: []
  },
  async onCommand(ctx) {
    if (ctx.command !== 'hello') return { action: 'pass' }
    const count = await ctx.storage.update(ctx.bot.id + ':count', (n) =>
      typeof n === 'number' ? n + 1 : 1
    )
    return {
      action: 'handled',
      reply: 'Hello, ' + (ctx.args.trim() || 'World') + '! (Call #' + count + ')'
    }
  }
}
\`\`\`

## 4. All 18 Hooks & Execution Order

\`\`\`text
[Lifecycle] onLoad (load/reload) / onUnload (reload replace / uninstall / worker shutdown)

[Inbound & Agent Pipeline]
beforeMessageParse (raw im.message.receive_v1 event)
→ user message parsing & default allow/deny/@mention rules
→ onAccessCheck (dynamic auth/rate-limiting; explicit deny-lists cannot be overridden)
→ resolveReplyTarget (choose thread vs group reply placement)
→ built-in /new, /stop, /status, /help (emits command.builtin event)
→ onMessage (raw text & attachment count)
→ onCommand (custom /commands)
→ multimodal enrichment (voice ASR, image/file downloads, merged forwards, Feishu docs)
→ afterEnrich (inspect or rewrite enriched promptText & local media paths)
→ fetch recent chat history & quoted message context
→ beforePrompt (receives prompt, recentChatContext, quotedMessageContext)
→ resolveAgentRoute (per-turn agentId, model, workspaceId, cwd, systemPrompt, safetyMode, timeoutSec overrides)
→ beforeConfirm (when safetyMode === 'confirm')
→ Agent execution (throttled onAgentStream progress callbacks)
→ afterReply (rewrite text, send extra replies, or suppress default delivery)
→ beforeBuildCard (customize card title/body/footer/suggestions or append Card 2.0 extraElements)
→ Feishu reply delivery
→ afterSend (archival/metrics with sentMessageId)
→ onError (failed Agent runs)

[Async Callbacks & Event Bus]
onCardAction (custom interactive card buttons, selects & Card 2.0 forms)
onEvent (connection, recall, filter, confirmation, task lifecycle & Orca status events)
\`\`\`

## 5. Base Context (\`PluginBaseContext\`)

Shared across the 12 regular message/Agent pipeline hooks:

- \`locale\`, \`bot\`, \`stats\`, \`runtime\`, \`config\`
- \`sessionKey\`, \`chatId\`, \`chatType\`, \`threadId?\`, \`senderOpenId?\`, \`messageId\`
- \`reply(text)\`, \`sendMarkdownCard(title, md, footer?)\`, \`sendCard(card)\`, \`patchCard(messageId, card)\`, \`sendMessage(chatId, text)\`
- \`addReaction(emojiType, messageId?)\`, \`removeReaction(reactionId, messageId?)\`
- \`sendFile(filePath, fileName?, chatId?)\`, \`sendImage(filePath, chatId?)\` (protected by credential path denylist & single-fd TOCTOU verification)
- \`storage\`: \`get\`, \`set\`, \`update(key, updater)\` (atomic mutex-serialized read-modify-write), \`delete\`, \`keys\`, \`getAll\`, \`clear\`
- \`exec(command, args, options?)\`: shell-free CLI execution (500–30000ms timeout)
- \`log(level, message)\`: scoped \`[plugin:<id>]\` logger

## 6. Key Hook Quick Reference

- **\`onAccessCheck\`**: receives \`defaultAllowed\`, \`defaultReason\`, \`isExplicitDeny\`; returns \`{ action: 'allow' | 'deny' | 'pass', reason?, reply? }\`.
- **\`afterEnrich\`**: receives \`promptText\`, \`voiceTranscript?\`, \`downloadedImages\`, \`downloadedFiles\`, \`docImages\`, \`docCount\`, \`mergedCount?\`, \`warnings\`; returns \`pass\`, \`handled\`, or \`{ action: 'continue', promptText?, extraContext? }\`.
- **\`resolveAgentRoute\`**: returns per-turn \`{ agentId?, model?, workspaceId?, cwd?, systemPrompt?, appendSystemPrompt?, safetyMode?, timeoutSec? }\`.
- **\`onAgentStream\`**: receives live \`textPreview\`, \`steps\`, \`processNotes\`, \`elapsedMs\`.
- **\`beforeBuildCard\`**: returns \`{ title?, body?, footer?: string | null, suggestions?, extraElements? }\` to append custom Card 2.0 interactive elements directly onto the reply card.
- **\`onCardAction\`**: receives \`action\`, \`actionValue\`, \`selectedOption?\`, \`formValue?\`, \`operatorOpenId?\`, \`openMessageId?\`, \`openChatId?\`, \`patchCard\`, and \`dispatchPrompt\`; returns \`{ handled: true, toast?, toastType?, card? }\`.
- **\`onEvent\`**: receives \`bot.connected\`, \`bot.disconnected\`, \`bot.error\`, \`message.recalled\`, \`message.filtered\`, \`command.builtin\`, \`confirm.requested\`, \`confirm.approved\`, \`confirm.rejected\`, \`confirm.expired\`, \`task.started\`, \`task.completed\`, \`task.failed\`, \`task.cancelled\`, and \`orca.status.changed\`.
`
