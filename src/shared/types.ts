export type FeishuDomain = 'feishu' | 'lark'

export type FeishuChatType = 'p2p' | 'group' | 'topic'

export type ReplyFormat = 'card' | 'markdown' | 'text'

export type ReplyStyle = 'stream' | 'once'

export type SafetyMode = 'read-only' | 'confirm' | 'full'

/**
 * How narrowly a trusted source bot is accepted.
 *
 * - `chat`: only groups in the merged `triggers.allowChats` list, or the legacy
 *   `chatId` pin when one is present (legacy keeps precedence so loading an old
 *   config never widens). A missing scope in older configs means this, never
 *   the broader one.
 * - `anyGroup`: any group chat this same bot can see, still requiring the
 *   exact source-bot app open_id, a structured mention and the tenant check.
 *
 * The broader scope is never inferred from an empty group list or a missing
 * field: the operator must choose it explicitly.
 */
export type TrustedNotificationScope = 'chat' | 'anyGroup'

/**
 * Narrow opt-in for notifications posted by one trusted bot.
 * Disabled by default. See `worker/feishu/trustedNotification.ts`.
 */
export interface TrustedNotificationConfig {
  enabled: boolean
  /** Absent in older configs; readers must treat that as `chat`. */
  scope?: TrustedNotificationScope
  /**
   * Legacy/explicit group pin.
   *
   * When non-empty it is the only group the trusted `chat` scope accepts, so
   * loading an old config keeps exactly its previous range. It is deliberately
   * *not* copied into `triggers.allowChats` on load: that list also admits
   * ordinary users in those groups, so migration must not broaden user access.
   * The panel clears this field only after the operator explicitly edits the
   * merged group list; from then on `triggers.allowChats` is authoritative.
   */
  chatId: string
  /**
   * @deprecated Migration-only field from older configs. It is merged into the
   * single allowed-sender list (`triggers.allowUsers`) on load and is never
   * consulted at runtime.
   */
  senderBotOpenId?: string
}

export const DEFAULT_TRUSTED_NOTIFICATION_CONFIG: TrustedNotificationConfig = {
  enabled: false,
  scope: 'chat',
  chatId: ''
}


export type BotConnectionState =
  | 'stopped'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error'

export interface BotTriggerRules {
  /** Whether to reply to all direct (p2p) messages. */
  replyAllP2P: boolean
  /** Whether group chats require @mentioning the bot. Default true. */
  groupRequireMention: boolean
  /**
   * When true (default), only users/chats in allowUsers or allowChats are served.
   * Safer default for local code execution.
   */
  whitelistOnly: boolean
  /** Allowed Feishu open_id / user_id list. */
  allowUsers: string[]
  /** Allowed Feishu chat_id list. */
  allowChats: string[]
  /** Blocked Feishu open_id / user_id list. */
  denyUsers: string[]
  /** Blocked Feishu chat_id list. */
  denyChats: string[]
  /** Admin open_ids allowed to run privileged commands like /agent. */
  adminUsers: string[]
}

export interface BotConfig {
  id: string
  name: string
  description: string
  /** Data URI (data:image/...) cached by worker so sandboxed panel needs no network. */
  avatarDataUri?: string
  /** Feishu bot open_id fetched via /bot/v3/info (used to detect @mentions). */
  botOpenId?: string
  domain: FeishuDomain
  appId: string
  enabled: boolean
  /** Multi-line Markdown System Prompt. */
  systemPrompt: string
  /** Selected AgentAdapter id; empty string ('') means inherit target Orca workspace's default agent. */
  agentId: string
  /** Optional model override passed to the Agent CLI (empty = CLI default). */
  model: string
  /** Orca execution environment ('local' or remote/SSH environment id/name). */
  environment: string
  /** Exact Orca workspace / worktree ID (distinguishes multiple workspaces under the same path); empty = active workspace. */
  workspaceId: string
  /** Working directory fallback; derived automatically from the bound Orca workspace. */
  cwd: string
  /** Optional directory containing business rules (AGENTS.md / CLAUDE.md / .feishu-rules.md). */
  contextDir: string
  triggers: BotTriggerRules
  /** Message format sent back to Feishu ('card' | 'markdown' | 'text'). */
  replyFormat: ReplyFormat
  /** Add a temporary "working" reaction to the user's message; removed when the task ends. */
  reactionEnabled: boolean
  /** Native progress for Markdown/text replies; opt-in for existing bots. */
  cotProgressEnabled?: boolean
  /** Proactively push Orca agent blocked/done alerts to Feishu. */
  proactiveAlerts: boolean
  /** Automatically fetch recent group/topic messages as context on @mention. */
  autoFetchThreadContext: boolean
  /** Optional per-group Orca session. Older configurations isolate threads. */
  shareGroupSession?: boolean
  /** OpenSSH host alias for image delivery to the selected remote environment. */
  imageSshHost?: string
  /** Maximum messages requested for recent chat context; omitted in older configs. */
  chatContextMessageLimit?: number
  /** Inject recent Feishu history on the first turn of a new session. Default true. */
  historyContextEnabled?: boolean
  /** Number of recent Feishu messages to inject on the first turn (1..50). */
  historyMaxMessages?: number
  /** Inject new user messages between feishu triggers on follow-up turns. */
  followUpHistoryEnabled?: boolean
  /** Number of new user messages to inject on follow-up turns (1..50). */
  followUpHistoryMaxMessages?: number
  /** Max characters per injected historical message (100..4000). Default 500. */
  historyMaxCharsPerMessage?: number
  /** Ignore delayed/offline Feishu messages created before bot startup. Default true. */
  ignoreOfflineMessages?: boolean
  /** Automatically publish long replies as an Orca Artifact link. */
  autoArtifactOnLongReply: boolean
  /** Show agent/model and elapsed duration footer in replies. Default true. */
  showModelAndDuration?: boolean
  /** Hide the colored card header banner on interactive cards. Default true. */
  hideCardHeader?: boolean
  /** Per-bot plugin enablement and configuration, keyed by plugin id. */
  plugins?: Record<string, BotPluginSetting>
  /** @deprecated Legacy input only; migrated into the trusted-source-notification plugin. */
  trustedNotifications?: TrustedNotificationConfig
  replyStyle: ReplyStyle
  safetyMode: SafetyMode
  /** Max single task duration in seconds (10..600). */
  timeoutSec: number
  /** Max concurrent tasks for this bot (1..10). */
  maxConcurrency: number
  /** Max conversation turns kept per session (1..50). */
  maxHistoryTurns: number
  createdAt: number
  updatedAt: number
}

export interface BotSecretMask {
  hasAppSecret: boolean
  appSecretMasked: string
  hasVerificationToken: boolean
  verificationTokenMasked: string
  hasEncryptKey: boolean
  encryptKeyMasked: string
}

export interface BotStats {
  todayDate: string
  todayMessages: number
  totalTasks: number
  successTasks: number
  failedTasks: number
  avgDurationMs: number
}

export interface BotRuntimeStatus {
  state: BotConnectionState
  lastError?: string
  connectedAt?: number
  reconnectAttempt: number
  activeTasks: number
}

export interface BotView {
  config: BotConfig
  secrets: BotSecretMask
  runtime: BotRuntimeStatus
  stats: BotStats
}

export interface BotCreateInput {
  name: string
  description?: string
  avatarDataUri?: string
  botOpenId?: string
  domain: FeishuDomain
  appId: string
  appSecret: string
  verificationToken?: string
  encryptKey?: string
  enabled?: boolean
  systemPrompt?: string
  agentId?: string
  model?: string
  environment?: string
  workspaceId?: string
  cwd?: string
  contextDir?: string
  triggers?: Partial<BotTriggerRules>
  replyFormat?: ReplyFormat
  reactionEnabled?: boolean
  cotProgressEnabled?: boolean
  proactiveAlerts?: boolean
  autoFetchThreadContext?: boolean
  shareGroupSession?: boolean
  imageSshHost?: string
  chatContextMessageLimit?: number
  historyContextEnabled?: boolean
  historyMaxMessages?: number
  followUpHistoryEnabled?: boolean
  followUpHistoryMaxMessages?: number
  historyMaxCharsPerMessage?: number
  ignoreOfflineMessages?: boolean
  autoArtifactOnLongReply?: boolean
  showModelAndDuration?: boolean
  hideCardHeader?: boolean
  plugins?: Record<string, BotPluginSetting>
  trustedNotifications?: TrustedNotificationConfig
  replyStyle?: ReplyStyle
  safetyMode?: SafetyMode
  timeoutSec?: number
  maxConcurrency?: number
  maxHistoryTurns?: number
}

export interface BotUpdateInput {
  id: string
  name?: string
  description?: string
  avatarDataUri?: string
  botOpenId?: string
  domain?: FeishuDomain
  appId?: string
  /** Only updated when provided and non-empty. */
  appSecret?: string
  verificationToken?: string
  encryptKey?: string
  enabled?: boolean
  systemPrompt?: string
  agentId?: string
  model?: string
  environment?: string
  workspaceId?: string
  cwd?: string
  contextDir?: string
  triggers?: Partial<BotTriggerRules>
  replyFormat?: ReplyFormat
  reactionEnabled?: boolean
  cotProgressEnabled?: boolean
  proactiveAlerts?: boolean
  autoFetchThreadContext?: boolean
  shareGroupSession?: boolean
  imageSshHost?: string
  chatContextMessageLimit?: number
  historyContextEnabled?: boolean
  historyMaxMessages?: number
  followUpHistoryEnabled?: boolean
  followUpHistoryMaxMessages?: number
  historyMaxCharsPerMessage?: number
  ignoreOfflineMessages?: boolean
  autoArtifactOnLongReply?: boolean
  showModelAndDuration?: boolean
  hideCardHeader?: boolean
  plugins?: Record<string, BotPluginSetting>
  trustedNotifications?: TrustedNotificationConfig
  replyStyle?: ReplyStyle
  safetyMode?: SafetyMode
  timeoutSec?: number
  maxConcurrency?: number
  maxHistoryTurns?: number
}

/**
 * One group the selected bot has joined, as returned by the Feishu
 * "get chat list the bot belongs to" API. `chatId` is copied verbatim from
 * the API response; entries without a verifiable `oc_...` id are dropped.
 */
export interface ChatDirectoryEntry {
  chatId: string
  name: string
  description: string
  chatMode: 'group' | 'topic' | 'unknown'
  external: boolean
  ownerId: string
  /** True when another listed group has the same (trimmed, case-insensitive) name. */
  duplicateName: boolean
  /** Base64 data URI of the group avatar, fetched and cached by the worker. */
  avatarDataUri?: string
}

export interface ChatDirectoryPage {
  items: ChatDirectoryEntry[]
  page: number
  pageSize: number
  total: number
  totalPages: number
  hasMore: boolean
  /** True when the server-side scan stopped at a bounded page count. */
  truncated: boolean
}

export type ChatDirectoryStatus =
  | 'ok'
  | 'permission_denied'
  | 'identity_unavailable'
  | 'error'

/**
 * A source-bot open_id that was previously verified by the trusted
 * notification gate for exactly this bot and group. The UI may offer it, but
 * only after an explicit click; it is never applied automatically.
 */
export interface VerifiedSenderSuggestion {
  chatId: string
  openId: string
  verifiedAt: number
}

export interface ListBotChatsInput {
  botId: string
  /** Case-insensitive group-name filter. Empty lists the first page. */
  query?: string
  /** 1-based page of the filtered result set. */
  page?: number
  pageSize?: number
}

export interface ListBotChatsResult {
  status: ChatDirectoryStatus
  /** Feishu API error code when one was returned; never a credential. */
  errorCode?: number
  page?: ChatDirectoryPage
  /** Only entries for this exact bot, verified by an accepted trusted event. */
  verifiedSenders: VerifiedSenderSuggestion[]
}

export interface TestConnectionInput {
  domain: FeishuDomain
  appId: string
  /** Optional when re-testing an existing saved bot by botId. */
  appSecret?: string
  botId?: string
}

export interface TestConnectionResult {
  ok: boolean
  botName?: string
  botOpenId?: string
  avatarDataUri?: string
  activateStatus?: number
  error?: string
}

export interface QrAuthStartInput {
  domain: FeishuDomain
  botName?: string
}

export interface QrAuthStartResult {
  sessionId: string
  authUrl: string
  qrDataUri: string
  expireIn: number
}

export type QrAuthUpdateEvent =
  | {
      sessionId: string
      status: 'polling' | 'slow_down' | 'domain_switched'
    }
  | {
      sessionId: string
      status: 'success'
      domain: FeishuDomain
      appId: string
      appSecret: string
      userOpenId?: string
      botName?: string
      botOpenId?: string
      avatarDataUri?: string
    }
  | {
      sessionId: string
      status: 'error'
      error: string
    }

export interface AgentCapabilities {
  supportsStreaming: boolean
  supportsReadOnly: boolean
  readOnlyMechanism?: string
  supportsToolApproval: boolean
  limitationNote?: string
}

export interface AgentInfo {
  id: string
  displayName: string
  available: boolean
  version?: string
  binaryPath?: string
  reason?: string
  capabilities: AgentCapabilities
}

export interface AgentModelOption {
  id: string
  label: string
  isDefault?: boolean
}

export interface AgentModelsInput {
  /** Effective agent id; empty falls back to the host's default available agent. */
  agentId?: string
  environment?: string
  /** Skip the short-lived worker cache. */
  force?: boolean
}

export interface AgentModelsResult {
  agentId: string
  /** True when Orca returned a model catalog for this agent. */
  enabled: boolean
  models: AgentModelOption[]
  warning?: string
}
export interface SessionTurn {
  role: 'user' | 'assistant'
  /** Truncated / summarized preview or full turn text used in context. */
  content: string
  timestamp: number
}

export interface SessionRecord {
  sessionKey: string
  botId: string
  chatId: string
  chatType: FeishuChatType
  threadId?: string
  senderOpenId?: string
  paused?: boolean
  /** Whether this Orca session has already received the bot role/context block. */
  contextSynced?: boolean
  agentIdOverride?: string
  modelOverride?: string
  /** Linked Orca session UUID so Feishu turns appear live inside Orca's workspace UI. */
  orcaSessionId?: string
  orcaHandle?: string
  orcaSurface?: 'chat' | 'terminal'
  /** Last inbound Feishu message handed to the executor, regardless of its outcome. */
  lastFeishuTriggerId?: string
  lastFeishuTriggerTimeMs?: number
  /** Last bridged run or delivered mailbox reply in this topic. */
  topicCursor?: string
  turns: SessionTurn[]
  updatedAt: number
}

export interface TaskHistoryItem {
  id: string
  botId: string
  sessionKey: string
  chatType: FeishuChatType
  threadId?: string
  agentId: string
  status: 'running' | 'pending_confirm' | 'success' | 'error' | 'cancelled'
  durationMs: number
  createdAt: number
  errorSummary?: string
  /** Short safe summary (e.g. char length / command), never raw secret. */
  promptPreview: string
}

export type LogLevel = 'info' | 'warn' | 'error'

export interface LogEntry {
  id: string
  timestamp: number
  level: LogLevel
  botId?: string
  scope: string
  message: string
}

export interface HostCapabilitiesReport {
  apiMajor: number
  apiMinor: number
  hasStorage: boolean
  hasSecrets: boolean
  hasNotifications: boolean
  hasWorkspaceRead: boolean
  hasStatusBar: boolean
  secretsProtection: 'os-keyring' | 'unavailable' | 'unknown'
}

export interface OrcaEnvironmentOption {
  /** 'local' or remote Orca environment name/id accepted by `orca ... --environment`. */
  id: string
  /** Human-readable display name (e.g. 'local' or 'evan'). */
  name: string
  kind: 'local' | 'ssh' | 'remote'
  connected: boolean
}

export interface WorkspaceOption {
  /** Exact Orca workspace id: `<repo-id>::<path>` for worktrees, `folder:<uuid>` for folder workspaces. */
  id: string
  /** Orca execution environment this workspace belongs to ('local' or remote env name/id). */
  environment?: string
  /** Selector accepted by `orca ... --worktree` (e.g. `id:<repo-id>::<path>` / `folder:<uuid>`). */
  selector?: string
  name: string
  project?: string | null
  /** Orca Bot name when this workspace is a Bot Home (e.g. 'iServer'). */
  bot?: string | null
  path: string
  branch: string | null
  kind?: 'worktree' | 'folder'
  hostId?: string | null
  /** Agent the workspace was created with, or the first agent currently open in it. */
  defaultAgentId?: string
  isActive?: boolean
}

export interface OrcaAgentStatusChangedEvent {
  workspaceId: string | null
  workspaceListId?: string
  paneKey: string
  terminalId?: string
  title?: string
  state: 'working' | 'blocked' | 'waiting' | 'done'
  receivedAt: number
  mainAgent?: {
    state: 'working' | 'blocked' | 'waiting' | 'done'
    outcome?: 'success' | 'failure' | 'cancellation' | 'superseded' | 'interruption' | 'unconfirmed'
    stateStartedAt: number
  }
  sessionId?: string
}

export type BridgePluginCategory =
  | 'command'
  | 'context'
  | 'postprocess'
  | 'event'
  | 'presentation'

export type BridgePluginHookName =
  | 'onLoad'
  | 'onUnload'
  | 'beforeMessageParse'
  | 'onAccessCheck'
  | 'resolveReplyTarget'
  | 'onMessage'
  | 'onCommand'
  | 'afterEnrich'
  | 'beforePrompt'
  | 'resolveAgentRoute'
  | 'beforeConfirm'
  | 'onAgentStream'
  | 'afterReply'
  | 'beforeBuildCard'
  | 'afterSend'
  | 'onCardAction'
  | 'onError'
  | 'onEvent'

export interface BridgePluginConfigField {
  key: string
  label: string
  labelEn?: string
  type:
    | 'boolean'
    | 'string'
    | 'password'
    | 'number'
    | 'select'
    | 'radio'
    | 'textarea'
    | 'tags'
    | 'kv'
    | 'notice'
    | 'divider'
    | 'chat-picker'
  description?: string
  descriptionEn?: string
  placeholder?: string
  defaultValue?: boolean | string | number | string[] | Record<string, string>
  min?: number
  max?: number
  options?: Array<{ value: string; label: string; labelEn?: string }>
  /** Show this field only when another field has the exact configured value. */
  visibleWhen?: { key: string; equals: boolean | string | number }
}

export interface BridgePluginLocalePack {
  name?: string
  description?: string
  fields?: Record<string, { label?: string; description?: string; placeholder?: string }>
}

export interface BridgePluginMeta {
  id: string
  name: string
  nameEn?: string
  version: string
  author: string
  description: string
  descriptionEn?: string
  /** Optional per-plugin Markdown documentation shown in the plugin card. */
  docs?: string
  docsEn?: string
  /** Optional multi-language packs keyed by locale code (e.g. 'zh', 'en', 'ja'). */
  i18n?: Record<string, BridgePluginLocalePack>
  category: BridgePluginCategory
  builtin: boolean
  /** Absolute file path for external plugins installed under ~/.feishu-connector/plugins/. */
  sourcePath?: string
  defaultEnabled: boolean
  commands?: string[]
  hooks: BridgePluginHookName[]
  configSchema: BridgePluginConfigField[]
}

export interface BotPluginSetting {
  enabled: boolean
  config?: Record<string, unknown>
}

export interface BridgeSnapshot {
  bots: BotView[]
  agents: AgentInfo[]
  plugins: BridgePluginMeta[]
  capabilities: HostCapabilitiesReport
  environments: OrcaEnvironmentOption[]
  defaultWorkspaceId: string
  defaultCwd: string
  workspaces: WorkspaceOption[]
  recentTasks: TaskHistoryItem[]
  sessions: SessionRecord[]
  logs: LogEntry[]
}

export interface OrcaHomeBotStatus {
  id: string
  name: string
  agent: string
  paused: boolean
  specialty: string
  homeChats: number
  folder: string
  boundProject: string
}

export interface OrcaAutomationStatus {
  id: string
  name: string
  enabled: boolean
  rrule: string
  botId: string
  workspaceId: string
  projectId: string
  lastRunStatus: string
  nextRunAt: number | null
  fifteenMinuteScan: boolean
}

export interface LarkCliStatus {
  installed: boolean
  binaryPath: string
  version: string
  actions: Array<{ id: 'send' | 'search' | 'mention' | 'pin'; command: string }>
}

export interface ConnectorSurfaces {
  bots: OrcaHomeBotStatus[]
  automations: OrcaAutomationStatus[]
  items: Array<{ automationId: string; lastRunStatus: string; lastRunAt: number | null }>
  scans: OrcaAutomationStatus[]
  larkCli: LarkCliStatus
  errors: string[]
}

export const DEFAULT_TASK_TIMEOUT_SEC = 600
export const MIN_TASK_TIMEOUT_SEC = 10
export const MAX_TASK_TIMEOUT_SEC = 3600
export const DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT = 50
export const MAX_CHAT_CONTEXT_MESSAGE_LIMIT = 50
export const DEFAULT_HISTORY_MAX_CHARS_PER_MESSAGE = 500
export const MIN_HISTORY_MAX_CHARS_PER_MESSAGE = 100
export const MAX_HISTORY_MAX_CHARS_PER_MESSAGE = 4000
export const DEFAULT_IGNORE_OFFLINE_MESSAGES = true

export const DEFAULT_TRIGGER_RULES: BotTriggerRules = {
  replyAllP2P: true,
  groupRequireMention: true,
  whitelistOnly: true,
  allowUsers: [],
  allowChats: [],
  denyUsers: [],
  denyChats: [],
  adminUsers: []
}

export const DEFAULT_SYSTEM_PROMPT_ZH = `你是一名通过飞书与用户协作的全能智能助手。

## 回复与行事准则
- 准确理解用户意图，回复清晰、精炼、有条理，善用 Markdown 分段与列表提升可读性。
- 无论是日常问答、信息总结、文案写作，还是结合本地工作区处理文档与任务，都基于事实作答；不确定时坦诚说明。
- 涉及删除文件、覆盖重要内容或执行高风险操作前，必须先说明影响并征得用户确认。
- 严禁泄露密钥、Token、密码等敏感信息。`

export const DEFAULT_SYSTEM_PROMPT_EN = `You are a versatile AI assistant collaborating with users through Feishu / Lark.

## Guidelines
- Understand the user's intent accurately and reply clearly, concisely, and with clean Markdown structure.
- Whether handling general Q&A, summarizing information, drafting content, or working with files in the local workspace, rely on verified facts and state uncertainty honestly.
- Before deleting files, overwriting important content, or running high-risk operations, explain the impact and ask for confirmation.
- Never expose secrets, tokens, passwords, or sensitive credentials.`
