import type {
  BotConfig,
  BotRuntimeStatus,
  BotStats,
  BridgePluginMeta,
  FeishuChatType,
  LogLevel,
  ReplyFormat,
  SafetyMode
} from '../../shared/types'
import type { AgentProcessStep } from '../agents/types'

export interface ParsedSlashCommand {
  /** Normalized lowercase command name without leading '/' (e.g. 'git'). */
  command: string
  /** Trimmed text following the command name. */
  args: string
}

export function parseSlashCommand(text: string): ParsedSlashCommand | null {
  const trimmed = text.trim()
  if (!trimmed.startsWith('/')) return null
  const match = /^\/([a-zA-Z0-9_-]+)(?:\s+([\s\S]*))?$/.exec(trimmed)
  if (!match || !match[1]) return null
  return {
    command: match[1].toLowerCase(),
    args: (match[2] ?? '').trim()
  }
}

export interface PluginStorageApi {
  get<T = unknown>(key: string): Promise<T | undefined>
  set(key: string, value: unknown): Promise<void>
  /** Atomic serialized read-modify-write under the plugin's storage mutex. */
  update<T = unknown>(
    key: string,
    updater: (prev: T | undefined) => T | Promise<T>
  ): Promise<T>
  delete(key: string): Promise<void>
  keys(): Promise<string[]>
  getAll(): Promise<Record<string, unknown>>
  clear(): Promise<void>
}

export interface PluginExecResult {
  stdout: string
  stderr: string
  exitCode: number | null
}

/** Lifecycle hook context (`onLoad` / `onUnload`). */
export interface PluginLifecycleContext {
  locale: 'zh' | 'en'
  pluginId: string
  storage: PluginStorageApi
  exec: (
    command: string,
    args: string[],
    opts?: { cwd?: string; timeoutMs?: number }
  ) => Promise<PluginExecResult>
  log: (level: LogLevel, message: string) => void
}

export interface PluginBaseContext {
  /** Active host locale ('zh' | 'en') so plugins can localize replies. */
  locale: 'zh' | 'en'
  bot: BotConfig
  stats: BotStats
  runtime: BotRuntimeStatus
  sessionKey: string
  chatId: string
  chatType: FeishuChatType
  threadId?: string
  senderOpenId?: string
  messageId: string
  /** Merged per-bot plugin configuration (schema defaults + user overrides). */
  config: Record<string, unknown>
  /** Reply with plain text to the originating Feishu chat/thread. */
  reply: (text: string) => Promise<void>
  /** Reply with a standard Feishu Markdown card (no raw card JSON needed). */
  sendMarkdownCard: (title: string, markdown: string, footer?: string) => Promise<void>
  /** Reply with a raw Feishu interactive card JSON object. */
  sendCard: (card: Record<string, unknown>) => Promise<void>
  /** Update an existing Feishu interactive card message in-place. */
  patchCard: (messageId: string, card: Record<string, unknown>) => Promise<void>
  /** Send a proactive text message to any Feishu chat_id. */
  sendMessage: (chatId: string, text: string) => Promise<void>
  /** Add an emoji reaction (e.g. 'THUMBSUP', 'DONE', 'OnIt') to a message (defaults to current messageId). */
  addReaction: (emojiType: string, targetMessageId?: string) => Promise<string | undefined>
  /** Remove an emoji reaction by reactionId from a message (defaults to current messageId). */
  removeReaction: (reactionId: string, targetMessageId?: string) => Promise<void>
  /** Upload & send a local file (validated via TOCTOU-safe reader & sensitive-path denylist). */
  sendFile: (filePath: string, fileName?: string) => Promise<void>
  /** Upload & send a local image (validated via TOCTOU-safe reader & sensitive-path denylist). */
  sendImage: (filePath: string) => Promise<string | undefined>
  /** Scoped JSON key-value storage persisted per plugin under ~/.feishu-connector/plugin-data/. */
  storage: PluginStorageApi
  /** Cross-platform CLI runner (uses `which` + `cross-spawn` with timeout). */
  exec: (
    command: string,
    args: string[],
    opts?: { cwd?: string; timeoutMs?: number }
  ) => Promise<PluginExecResult>
  /** Emit a scoped log entry visible in the plugin Logs tab. */
  log: (level: LogLevel, message: string) => void
}

/**
 * Earliest inbound hook: runs on the raw Feishu event before the host's
 * user-message parser and permission pipeline.
 */
export interface BeforeMessageParseContext {
  locale: 'zh' | 'en'
  bot: BotConfig
  /** Raw `im.message.receive_v1` event. Treat every field as untrusted input. */
  rawEvent: unknown
  /** Merged per-bot plugin configuration (schema defaults + user overrides). */
  config: Record<string, unknown>
  storage: PluginStorageApi
  fetchCardContent: (chatId: string, messageId: string) => Promise<string | undefined>
  log: (level: LogLevel, message: string) => void
}

export type BeforeMessageParseResult =
  | { action: 'handled' }
  | { action: 'pass' }
  | void

/**
 * Access / permission hook: runs right after host trigger rules (`evaluateTriggerRules`),
 * allowing plugins to implement dynamic auth, rate limits, time windows, or temporary guest access.
 * Note: explicit `denyUsers` / `denyChats` blocks (`sender_denied` / `chat_denied`) cannot be overridden to allow.
 */
export interface AccessCheckHookContext {
  locale: 'zh' | 'en'
  bot: BotConfig
  config: Record<string, unknown>
  chatId: string
  chatType: FeishuChatType
  threadId?: string
  senderOpenId?: string
  messageId: string
  mentionedBot: boolean
  rawText: string
  messageType: string
  /** Result computed by the host's built-in trigger & whitelist rules. */
  defaultAllowed: boolean
  defaultReason?: string
  /** True when blocked specifically by `denyUsers` or `denyChats`. */
  isExplicitDeny: boolean
  reply: (text: string) => Promise<void>
  storage: PluginStorageApi
  log: (level: LogLevel, message: string) => void
}

export type AccessCheckHookResult =
  | { action: 'allow' }
  | { action: 'deny'; reason?: string; reply?: string }
  | { action: 'pass' }
  | void

/** Inbound hook: fires on every accepted Feishu message (before commands & multimodal enrichment). */
export interface MessageHookContext extends PluginBaseContext {
  rawText: string
  messageType: string
  attachmentCount: number
}

export type MessageHookResult =
  | {
      action: 'handled'
      reply?: string
      card?: Record<string, unknown>
    }
  | {
      action: 'continue'
      reply?: string
      card?: Record<string, unknown>
      modifiedText?: string
      extraContext?: string
    }
  | {
      action: 'pass'
    }
  | void

/** Inbound hook: fires on `/command` messages (after built-in `/new`, `/stop`, `/status`, `/help`). */
export interface CommandHookContext extends PluginBaseContext {
  command: string
  args: string
  rawText: string
}

export type CommandHookResult = MessageHookResult

/**
 * Post-enrichment hook: fires after voice ASR, images, files, merged-forwards,
 * and linked Feishu docs have been downloaded/parsed into local files and text.
 */
export interface AfterEnrichHookContext extends PluginBaseContext {
  rawText: string
  promptText: string
  voiceTranscript?: string
  downloadedImages: string[]
  downloadedFiles: string[]
  docImages: string[]
  docCount: number
  mergedCount?: number
  warnings: string[]
}

export type AfterEnrichHookResult =
  | {
      action: 'handled'
      reply?: string
      card?: Record<string, unknown>
    }
  | {
      action: 'continue'
      promptText?: string
      extraContext?: string
      reply?: string
      card?: Record<string, unknown>
    }
  | {
      action: 'pass'
    }
  | void

/** Inbound hook: fires right before the final prompt is dispatched to Orca Agent. */
export interface BeforePromptContext extends PluginBaseContext {
  prompt: string
  recentChatContext?: string
  quotedMessageContext?: string
}

export type BeforePromptResult =
  | {
      prompt?: string
      extraContext?: string
      abort?: boolean
      reply?: string
      card?: Record<string, unknown>
    }
  | void

/**
 * Dynamic Agent Routing hook: fires before confirmation & Agent execution,
 * allowing per-turn overrides of Agent, model, workspace, cwd, systemPrompt,
 * safetyMode (e.g. auto-approving safe queries), or timeoutSec without mutating BotConfig.
 */
export interface ResolveAgentRouteContext extends PluginBaseContext {
  prompt: string
  agentId: string
  model?: string
  workspaceId?: string
  cwd: string
  systemPrompt: string
  safetyMode: SafetyMode
  replyFormat: ReplyFormat
  timeoutSec: number
}

export type ResolveAgentRouteResult =
  | {
      agentId?: string
      model?: string
      workspaceId?: string
      cwd?: string
      systemPrompt?: string
      appendSystemPrompt?: string
      safetyMode?: SafetyMode
      timeoutSec?: number
    }
  | void

/** Presentation hook: fires before the approval/confirmation card is built. */
export interface BeforeConfirmContext extends PluginBaseContext {
  agentName: string
  workspaceName?: string
  workspaceId?: string
  cwd: string
  promptPreview: string
  model?: string
  replyInThread: boolean
  isTopLevelGroupMention: boolean
}

export type BeforeConfirmResult =
  | {
      agentName?: string
      workspaceName?: string
      cwd?: string
      /** false removes workspace/path and model from the compact meta line. */
      showWorkspace?: boolean
      /** Full replacement card; later hooks can still receive it. */
      card?: Record<string, unknown>
    }
  | void

/** Presentation hook: fires after routing, before approval/final replies are sent. */
export interface ResolveReplyTargetContext extends PluginBaseContext {
  /** The chat type the user actually sent into: group for a top-level mention. */
  sourceChatType: FeishuChatType
  /** Effective type after group-mention-to-thread mapping. */
  effectiveChatType: FeishuChatType
  isTopLevelGroupMention: boolean
  replyInThread: boolean
  replyToMessageId?: string
}

export type ResolveReplyTargetResult =
  | {
      replyInThread?: boolean
      replyToMessageId?: string
    }
  | void

/** Live progress hook: fires during Agent execution when tool steps or streaming chunks update. */
export interface AgentStreamHookContext extends PluginBaseContext {
  prompt: string
  textPreview: string
  steps: AgentProcessStep[]
  processNotes: string[]
  elapsedMs: number
}

/** Outbound hook 1: fires after Agent finishes, right before sending the reply to Feishu. */
export interface AfterReplyContext extends PluginBaseContext {
  prompt: string
  replyText: string
  ok: boolean
  durationMs: number
}

export type AfterReplyResult =
  | {
      replyText?: string
      /** If true, suppress the default Feishu reply (streaming cards are closed cleanly). */
      suppress?: boolean
      extraReply?: string
      extraCard?: Record<string, unknown>
    }
  | void

/**
 * Outbound card customization hook: fires right before the final reply card is built,
 * letting plugins customize title/body/footer, edit AI quick-reply suggestions, or
 * append custom Card 2.0 interactive elements (buttons, forms, notes) handled by `onCardAction`.
 */
export interface BeforeBuildCardContext extends PluginBaseContext {
  prompt: string
  title: string
  body: string
  status: 'done' | 'error' | 'cancelled'
  footer?: string
  suggestions: string[]
  extraElements: Record<string, unknown>[]
}

export type BeforeBuildCardResult =
  | {
      title?: string
      body?: string
      footer?: string | null
      suggestions?: string[]
      extraElements?: Record<string, unknown>[]
    }
  | void

/** Outbound hook 2: fires after the reply has been delivered to Feishu (for archival/metrics). */
export interface AfterSendContext extends PluginBaseContext {
  prompt: string
  replyText: string
  ok: boolean
  durationMs: number
  sentMessageId?: string
}

/**
 * Interactive card callback hook: fires when a user clicks any non-reserved button,
 * select menu, or submits a form on a Feishu interactive card (`card.action.trigger`).
 * Reserved host actions (`approve`, `reject`, `fab_*`) are handled directly by the host.
 */
export interface CardActionHookContext {
  locale: 'zh' | 'en'
  bot: BotConfig
  config: Record<string, unknown>
  /** Normalized action name (`action.value.action` if string, otherwise `'custom'`). */
  action: string
  /** Full `action.value` payload attached to the clicked component. */
  actionValue: Record<string, unknown>
  /** Selected option value for `select_static` / `picker` components. */
  selectedOption?: string
  /** Submitted key-value map for Card 2.0 `<form>` containers. */
  formValue?: Record<string, unknown>
  /** Component tag / name from Feishu callback event. */
  actionTag?: string
  actionName?: string
  operatorOpenId?: string
  openMessageId?: string
  openChatId?: string
  storage: PluginStorageApi
  exec: (
    command: string,
    args: string[],
    opts?: { cwd?: string; timeoutMs?: number }
  ) => Promise<PluginExecResult>
  sendMessage: (chatId: string, text: string) => Promise<void>
  sendCard: (chatId: string, card: Record<string, unknown>) => Promise<void>
  sendMarkdownCard: (chatId: string, title: string, markdown: string, footer?: string) => Promise<void>
  patchCard: (messageId: string, card: Record<string, unknown>) => Promise<void>
  /** Trigger a new Agent turn directly from a card button interaction. */
  dispatchPrompt: (params: {
    chatId: string
    chatType?: FeishuChatType
    threadId?: string
    replyToMessageId?: string
    prompt: string
  }) => Promise<void>
  log: (level: LogLevel, message: string) => void
}

export type CardActionHookResult =
  | {
      handled: true
      toast?: string
      toastType?: 'info' | 'success' | 'warning' | 'error'
      /** Optional replacement Card JSON returned synchronously in the 3s callback ACK. */
      card?: Record<string, unknown>
    }
  | { handled?: false }
  | void

/** Error hook: fires when an Agent task fails. */
export interface ErrorHookContext extends PluginBaseContext {
  prompt: string
  error: string
  durationMs: number
}

export type BridgeEventName =
  | 'bot.connected'
  | 'bot.disconnected'
  | 'bot.error'
  | 'message.recalled'
  | 'message.filtered'
  | 'command.builtin'
  | 'confirm.requested'
  | 'confirm.approved'
  | 'confirm.rejected'
  | 'confirm.expired'
  | 'task.started'
  | 'task.completed'
  | 'task.failed'
  | 'task.cancelled'
  | 'orca.status.changed'
  | (string & {})

export interface PluginEventContext {
  locale: 'zh' | 'en'
  bot: BotConfig
  event: BridgeEventName
  payload: Record<string, unknown>
  config: Record<string, unknown>
  storage: PluginStorageApi
  exec: (
    command: string,
    args: string[],
    opts?: { cwd?: string; timeoutMs?: number }
  ) => Promise<PluginExecResult>
  sendMessage?: (chatId: string, text: string) => Promise<void>
  sendCard?: (chatId: string, card: Record<string, unknown>) => Promise<void>
  sendMarkdownCard?: (chatId: string, title: string, markdown: string, footer?: string) => Promise<void>
  log: (level: LogLevel, message: string) => void
}

/**
 * Community-facing plugin contract for Feishu Connector.
 * Export as `export default plugin` from an ESM `.mjs` file under `~/.feishu-connector/plugins/`.
 */
export interface BridgePlugin {
  meta: BridgePluginMeta
  onLoad?: (ctx: PluginLifecycleContext) => Promise<void> | void
  onUnload?: (ctx: PluginLifecycleContext) => Promise<void> | void
  beforeMessageParse?: (
    ctx: BeforeMessageParseContext
  ) => Promise<BeforeMessageParseResult> | BeforeMessageParseResult
  onAccessCheck?: (
    ctx: AccessCheckHookContext
  ) => Promise<AccessCheckHookResult> | AccessCheckHookResult
  resolveReplyTarget?: (
    ctx: ResolveReplyTargetContext
  ) => Promise<ResolveReplyTargetResult> | ResolveReplyTargetResult
  onMessage?: (ctx: MessageHookContext) => Promise<MessageHookResult> | MessageHookResult
  onCommand?: (ctx: CommandHookContext) => Promise<CommandHookResult> | CommandHookResult
  afterEnrich?: (
    ctx: AfterEnrichHookContext
  ) => Promise<AfterEnrichHookResult> | AfterEnrichHookResult
  beforePrompt?: (ctx: BeforePromptContext) => Promise<BeforePromptResult> | BeforePromptResult
  resolveAgentRoute?: (
    ctx: ResolveAgentRouteContext
  ) => Promise<ResolveAgentRouteResult> | ResolveAgentRouteResult
  beforeConfirm?: (ctx: BeforeConfirmContext) => Promise<BeforeConfirmResult> | BeforeConfirmResult
  onAgentStream?: (ctx: AgentStreamHookContext) => Promise<void> | void
  afterReply?: (ctx: AfterReplyContext) => Promise<AfterReplyResult> | AfterReplyResult
  beforeBuildCard?: (
    ctx: BeforeBuildCardContext
  ) => Promise<BeforeBuildCardResult> | BeforeBuildCardResult
  afterSend?: (ctx: AfterSendContext) => Promise<void> | void
  onCardAction?: (
    ctx: CardActionHookContext
  ) => Promise<CardActionHookResult> | CardActionHookResult
  onError?: (ctx: ErrorHookContext) => Promise<void> | void
  onEvent?: (ctx: PluginEventContext) => Promise<void> | void
}
