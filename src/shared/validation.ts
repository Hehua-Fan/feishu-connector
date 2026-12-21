import {
  MAX_HISTORY_MAX_CHARS_PER_MESSAGE,
  MIN_HISTORY_MAX_CHARS_PER_MESSAGE,
  MAX_CHAT_CONTEXT_MESSAGE_LIMIT,
  MAX_TASK_TIMEOUT_SEC,
  MIN_TASK_TIMEOUT_SEC,
  type BotCreateInput,
  type BotPluginSetting,
  type BotTriggerRules,
  type BotUpdateInput,
  type FeishuDomain,
  type ListBotChatsInput,
  type ReplyFormat,
  type ReplyStyle,
  type SafetyMode,
  type TestConnectionInput,
  type TrustedNotificationConfig,
  type TrustedNotificationScope
} from './types'

export class ValidationError extends Error {
  readonly code = 'invalid_params' as const
  constructor(message: string) {
    super(message)
    this.name = 'ValidationError'
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function requireString(obj: Record<string, unknown>, key: string, maxLen = 4096): string {
  const val = obj[key]
  if (typeof val !== 'string' || val.trim().length === 0) {
    throw new ValidationError(`Field "${key}" must be a non-empty string.`)
  }
  if (val.length > maxLen) {
    throw new ValidationError(`Field "${key}" exceeds max length ${maxLen}.`)
  }
  return val.trim()
}

function optionalString(obj: Record<string, unknown>, key: string, maxLen = 16384): string | undefined {
  const val = obj[key]
  if (val === undefined || val === null) return undefined
  if (typeof val !== 'string') {
    throw new ValidationError(`Field "${key}" must be a string.`)
  }
  if (val.length > maxLen) {
    throw new ValidationError(`Field "${key}" exceeds max length ${maxLen}.`)
  }
  return val
}

function parseImageSshHost(raw: Record<string, unknown>): string | undefined {
  const host = optionalString(raw, 'imageSshHost', 255)?.trim()
  if (host && !/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(host)) {
    throw new ValidationError('Enter an OpenSSH host alias for the selected environment.')
  }
  return host
}

function parseDomain(val: unknown): FeishuDomain {
  if (val === 'feishu' || val === 'lark') return val
  throw new ValidationError('Field "domain" must be "feishu" or "lark".')
}

function parseReplyFormat(val: unknown): ReplyFormat | undefined {
  if (val === undefined) return undefined
  if (val === 'card' || val === 'markdown' || val === 'text') return val
  throw new ValidationError('Field "replyFormat" must be "card", "markdown", or "text".')
}

function parseBoolean(val: unknown, field: string): boolean | undefined {
  if (val === undefined) return undefined
  if (typeof val !== 'boolean') {
    throw new ValidationError(`Field "${field}" must be boolean.`)
  }
  return val
}

function parseReplyStyle(val: unknown): ReplyStyle | undefined {
  if (val === undefined) return undefined
  if (val === 'stream' || val === 'once') return val
  throw new ValidationError('Field "replyStyle" must be "stream" or "once".')
}

function parseSafetyMode(val: unknown): SafetyMode | undefined {
  if (val === undefined) return undefined
  if (val === 'read-only' || val === 'confirm' || val === 'full') return val
  throw new ValidationError('Field "safetyMode" must be "read-only", "confirm", or "full".')
}

function parseStringArray(val: unknown, field: string): string[] | undefined {
  if (val === undefined) return undefined
  if (!Array.isArray(val)) {
    throw new ValidationError(`Field "${field}" must be an array of strings.`)
  }
  const out: string[] = []
  for (const item of val) {
    if (typeof item !== 'string') {
      throw new ValidationError(`Field "${field}" must contain only strings.`)
    }
    const trimmed = item.trim()
    if (trimmed.length > 0 && !out.includes(trimmed)) {
      out.push(trimmed)
    }
  }
  return out
}

function parseNumberRange(
  val: unknown,
  field: string,
  min: number,
  max: number
): number | undefined {
  if (val === undefined) return undefined
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    throw new ValidationError(`Field "${field}" must be a finite number.`)
  }
  const rounded = Math.round(val)
  if (rounded < min || rounded > max) {
    throw new ValidationError(`Field "${field}" must be between ${min} and ${max}.`)
  }
  return rounded
}

function parseChatContextMessageLimit(value: unknown): number | undefined {
  if (value === undefined) return undefined
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > MAX_CHAT_CONTEXT_MESSAGE_LIMIT) {
    throw new ValidationError(
      `Field "chatContextMessageLimit" must be a whole number between 1 and ${MAX_CHAT_CONTEXT_MESSAGE_LIMIT}.`
    )
  }
  return value
}

function parseHistoryMessageLimit(value: unknown, field: string): number | undefined {
  if (value === undefined) return undefined
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > MAX_CHAT_CONTEXT_MESSAGE_LIMIT
  ) {
    throw new ValidationError(
      `Field "${field}" must be a whole number between 1 and ${MAX_CHAT_CONTEXT_MESSAGE_LIMIT}.`
    )
  }
  return value
}

function parseHistoryMaxCharsPerMessage(value: unknown): number | undefined {
  if (value === undefined) return undefined
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < MIN_HISTORY_MAX_CHARS_PER_MESSAGE ||
    value > MAX_HISTORY_MAX_CHARS_PER_MESSAGE
  ) {
    throw new ValidationError(
      `Field "historyMaxCharsPerMessage" must be a whole number between ${MIN_HISTORY_MAX_CHARS_PER_MESSAGE} and ${MAX_HISTORY_MAX_CHARS_PER_MESSAGE}.`
    )
  }
  return value
}

function parsePartialTriggers(val: unknown): Partial<BotTriggerRules> | undefined {
  if (val === undefined) return undefined
  if (!isRecord(val)) {
    throw new ValidationError('Field "triggers" must be an object.')
  }
  const out: Partial<BotTriggerRules> = {}
  if (val.replyAllP2P !== undefined) {
    if (typeof val.replyAllP2P !== 'boolean') {
      throw new ValidationError('Field "triggers.replyAllP2P" must be boolean.')
    }
    out.replyAllP2P = val.replyAllP2P
  }
  if (val.groupRequireMention !== undefined) {
    if (typeof val.groupRequireMention !== 'boolean') {
      throw new ValidationError('Field "triggers.groupRequireMention" must be boolean.')
    }
    out.groupRequireMention = val.groupRequireMention
  }
  if (val.whitelistOnly !== undefined) {
    if (typeof val.whitelistOnly !== 'boolean') {
      throw new ValidationError('Field "triggers.whitelistOnly" must be boolean.')
    }
    out.whitelistOnly = val.whitelistOnly
  }
  const allowUsers = parseStringArray(val.allowUsers, 'triggers.allowUsers')
  if (allowUsers !== undefined) out.allowUsers = allowUsers
  const allowChats = parseStringArray(val.allowChats, 'triggers.allowChats')
  if (allowChats !== undefined) out.allowChats = allowChats
  const denyUsers = parseStringArray(val.denyUsers, 'triggers.denyUsers')
  if (denyUsers !== undefined) out.denyUsers = denyUsers
  const denyChats = parseStringArray(val.denyChats, 'triggers.denyChats')
  if (denyChats !== undefined) out.denyChats = denyChats
  const adminUsers = parseStringArray(val.adminUsers, 'triggers.adminUsers')
  if (adminUsers !== undefined) out.adminUsers = adminUsers
  return out
}

function parseTrustedNotifications(raw: unknown): TrustedNotificationConfig | undefined {
  if (raw === undefined) return undefined
  if (!isRecord(raw)) {
    throw new ValidationError('Field "trustedNotifications" must be an object.')
  }
  const enabled = raw.enabled === undefined ? false : raw.enabled
  if (typeof enabled !== 'boolean') {
    throw new ValidationError('Field "trustedNotifications.enabled" must be boolean.')
  }
  // Missing scope in an old payload keeps the original single-group rule.
  // Anything other than the two explicit values is rejected, never widened.
  let scope: TrustedNotificationScope
  if (raw.scope === undefined) {
    scope = 'chat'
  } else if (raw.scope === 'chat' || raw.scope === 'anyGroup') {
    scope = raw.scope
  } else {
    throw new ValidationError('Field "trustedNotifications.scope" must be "chat" or "anyGroup".')
  }
  const chatId = optionalString(raw, 'chatId', 128)?.trim() ?? ''
  // The trusted sender is part of the single `triggers.allowUsers` list; a
  // legacy `senderBotOpenId` is migrated by the store, not accepted as a
  // second list here.
  //
  // A missing `chatId` is no longer an error: the merged `triggers.allowChats`
  // list is the primary group source and `chatId` only remains as a legacy
  // pin. An enabled `chat` scope with no group at all fails closed at runtime
  // (`chat_unset`) and the panel warns before opting in; it is never widened
  // to `anyGroup` here.
  return { enabled, scope, chatId }
}

function parsePluginSettings(raw: unknown): Record<string, BotPluginSetting> | undefined {
  if (raw === undefined) return undefined
  if (!isRecord(raw)) {
    throw new ValidationError('Field "plugins" must be an object.')
  }
  const out: Record<string, BotPluginSetting> = {}
  for (const [pluginId, val] of Object.entries(raw)) {
    if (!pluginId || pluginId.length > 80) continue
    if (!isRecord(val)) {
      throw new ValidationError(`Plugin setting "${pluginId}" must be an object.`)
    }
    const enabled = Boolean(val.enabled)
    const config = isRecord(val.config) ? { ...val.config } : undefined
    out[pluginId] = config ? { enabled, config } : { enabled }
  }
  return out
}

export function validateBotCreateInput(raw: unknown): BotCreateInput {
  if (!isRecord(raw)) {
    throw new ValidationError('Bot create payload must be an object.')
  }
  const name = requireString(raw, 'name', 80)
  const domain = parseDomain(raw.domain)
  const appId = requireString(raw, 'appId', 128)
  const appSecret = requireString(raw, 'appSecret', 256)

  return {
    name,
    description: optionalString(raw, 'description', 300)?.trim() ?? '',
    avatarDataUri: optionalString(raw, 'avatarDataUri', 256_000),
    botOpenId: optionalString(raw, 'botOpenId', 128)?.trim(),
    domain,
    appId,
    appSecret,
    verificationToken: optionalString(raw, 'verificationToken', 256)?.trim(),
    encryptKey: optionalString(raw, 'encryptKey', 256)?.trim(),
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : false,
    systemPrompt: optionalString(raw, 'systemPrompt', 32_000) ?? '',
    agentId: optionalString(raw, 'agentId', 64)?.trim() ?? '',
    model: optionalString(raw, 'model', 128)?.trim() ?? '',
    environment: optionalString(raw, 'environment', 128)?.trim() || 'local',
    workspaceId: optionalString(raw, 'workspaceId', 512)?.trim() ?? '',
    cwd: optionalString(raw, 'cwd', 1024)?.trim() ?? '',
    contextDir: optionalString(raw, 'contextDir', 1024)?.trim() ?? '',
    triggers: parsePartialTriggers(raw.triggers),
    replyFormat: parseReplyFormat(raw.replyFormat),
    cotProgressEnabled: parseBoolean(raw.cotProgressEnabled, 'cotProgressEnabled'),
    reactionEnabled: parseBoolean(raw.reactionEnabled, 'reactionEnabled'),
    proactiveAlerts: parseBoolean(raw.proactiveAlerts, 'proactiveAlerts'),
    autoFetchThreadContext: parseBoolean(raw.autoFetchThreadContext, 'autoFetchThreadContext'),
    shareGroupSession: parseBoolean(raw.shareGroupSession, 'shareGroupSession'),
    imageSshHost: parseImageSshHost(raw),
    chatContextMessageLimit: parseChatContextMessageLimit(raw.chatContextMessageLimit),
    historyContextEnabled: parseBoolean(raw.historyContextEnabled, 'historyContextEnabled'),
    historyMaxMessages: parseHistoryMessageLimit(raw.historyMaxMessages, 'historyMaxMessages'),
    followUpHistoryEnabled: parseBoolean(raw.followUpHistoryEnabled, 'followUpHistoryEnabled'),
    followUpHistoryMaxMessages: parseHistoryMessageLimit(
      raw.followUpHistoryMaxMessages,
      'followUpHistoryMaxMessages'
    ),
    historyMaxCharsPerMessage: parseHistoryMaxCharsPerMessage(raw.historyMaxCharsPerMessage),
    ignoreOfflineMessages: parseBoolean(raw.ignoreOfflineMessages, 'ignoreOfflineMessages'),
    autoArtifactOnLongReply: parseBoolean(raw.autoArtifactOnLongReply, 'autoArtifactOnLongReply'),
    showModelAndDuration: parseBoolean(raw.showModelAndDuration, 'showModelAndDuration'),
    hideCardHeader: parseBoolean(raw.hideCardHeader, 'hideCardHeader'),
    plugins: parsePluginSettings(raw.plugins),
    trustedNotifications: parseTrustedNotifications(raw.trustedNotifications),
    replyStyle: parseReplyStyle(raw.replyStyle),
    safetyMode: parseSafetyMode(raw.safetyMode),
    timeoutSec: parseNumberRange(
      raw.timeoutSec,
      'timeoutSec',
      MIN_TASK_TIMEOUT_SEC,
      MAX_TASK_TIMEOUT_SEC
    ),
    maxConcurrency: parseNumberRange(raw.maxConcurrency, 'maxConcurrency', 1, 10),
    maxHistoryTurns: parseNumberRange(raw.maxHistoryTurns, 'maxHistoryTurns', 1, 50)
  }
}

export function validateBotUpdateInput(raw: unknown): BotUpdateInput {
  if (!isRecord(raw)) {
    throw new ValidationError('Bot update payload must be an object.')
  }
  const id = requireString(raw, 'id', 64)
  const out: BotUpdateInput = { id }
  if (raw.name !== undefined) out.name = requireString(raw, 'name', 80)
  if (raw.description !== undefined) out.description = optionalString(raw, 'description', 300)?.trim()
  if (raw.avatarDataUri !== undefined) out.avatarDataUri = optionalString(raw, 'avatarDataUri', 256_000)
  if (raw.botOpenId !== undefined) out.botOpenId = optionalString(raw, 'botOpenId', 128)?.trim()
  if (raw.domain !== undefined) out.domain = parseDomain(raw.domain)
  if (raw.appId !== undefined) out.appId = requireString(raw, 'appId', 128)
  if (raw.appSecret !== undefined) out.appSecret = optionalString(raw, 'appSecret', 256)?.trim()
  if (raw.verificationToken !== undefined) {
    out.verificationToken = optionalString(raw, 'verificationToken', 256)?.trim()
  }
  if (raw.encryptKey !== undefined) out.encryptKey = optionalString(raw, 'encryptKey', 256)?.trim()
  if (raw.enabled !== undefined) {
    if (typeof raw.enabled !== 'boolean') throw new ValidationError('Field "enabled" must be boolean.')
    out.enabled = raw.enabled
  }
  if (raw.systemPrompt !== undefined) out.systemPrompt = optionalString(raw, 'systemPrompt', 32_000)
  if (raw.agentId !== undefined) out.agentId = optionalString(raw, 'agentId', 64)?.trim() ?? ''
  if (raw.model !== undefined) out.model = optionalString(raw, 'model', 128)?.trim()
  if (raw.environment !== undefined) {
    out.environment = optionalString(raw, 'environment', 128)?.trim() || 'local'
  }
  if (raw.workspaceId !== undefined) {
    out.workspaceId = optionalString(raw, 'workspaceId', 512)?.trim() ?? ''
  }
  if (raw.cwd !== undefined) out.cwd = optionalString(raw, 'cwd', 1024)?.trim()
  if (raw.contextDir !== undefined) out.contextDir = optionalString(raw, 'contextDir', 1024)?.trim()
  if (raw.triggers !== undefined) out.triggers = parsePartialTriggers(raw.triggers)
  if (raw.replyFormat !== undefined) out.replyFormat = parseReplyFormat(raw.replyFormat)
  if (raw.cotProgressEnabled !== undefined) {
    out.cotProgressEnabled = parseBoolean(raw.cotProgressEnabled, 'cotProgressEnabled')
  }
  if (raw.reactionEnabled !== undefined) {
    out.reactionEnabled = parseBoolean(raw.reactionEnabled, 'reactionEnabled')
  }
  if (raw.proactiveAlerts !== undefined) {
    out.proactiveAlerts = parseBoolean(raw.proactiveAlerts, 'proactiveAlerts')
  }
  if (raw.autoFetchThreadContext !== undefined) {
    out.autoFetchThreadContext = parseBoolean(raw.autoFetchThreadContext, 'autoFetchThreadContext')
  }
  if (raw.shareGroupSession !== undefined) out.shareGroupSession = parseBoolean(raw.shareGroupSession, 'shareGroupSession')
  if (raw.imageSshHost !== undefined) out.imageSshHost = parseImageSshHost(raw)
  if (raw.chatContextMessageLimit !== undefined) {
    out.chatContextMessageLimit = parseChatContextMessageLimit(raw.chatContextMessageLimit)
  }
  if (raw.historyContextEnabled !== undefined) {
    out.historyContextEnabled = parseBoolean(raw.historyContextEnabled, 'historyContextEnabled')
  }
  if (raw.historyMaxMessages !== undefined) {
    out.historyMaxMessages = parseHistoryMessageLimit(raw.historyMaxMessages, 'historyMaxMessages')
  }
  if (raw.followUpHistoryEnabled !== undefined) {
    out.followUpHistoryEnabled = parseBoolean(raw.followUpHistoryEnabled, 'followUpHistoryEnabled')
  }
  if (raw.followUpHistoryMaxMessages !== undefined) {
    out.followUpHistoryMaxMessages = parseHistoryMessageLimit(
      raw.followUpHistoryMaxMessages,
      'followUpHistoryMaxMessages'
    )
  }
  if (raw.historyMaxCharsPerMessage !== undefined) {
    out.historyMaxCharsPerMessage = parseHistoryMaxCharsPerMessage(raw.historyMaxCharsPerMessage)
  }
  if (raw.ignoreOfflineMessages !== undefined) {
    out.ignoreOfflineMessages = parseBoolean(raw.ignoreOfflineMessages, 'ignoreOfflineMessages')
  }
  if (raw.autoArtifactOnLongReply !== undefined) {
    out.autoArtifactOnLongReply = parseBoolean(raw.autoArtifactOnLongReply, 'autoArtifactOnLongReply')
  }
  if (raw.showModelAndDuration !== undefined) {
    out.showModelAndDuration = parseBoolean(raw.showModelAndDuration, 'showModelAndDuration')
  }
  if (raw.hideCardHeader !== undefined) {
    out.hideCardHeader = parseBoolean(raw.hideCardHeader, 'hideCardHeader')
  }
  if (raw.plugins !== undefined) {
    out.plugins = parsePluginSettings(raw.plugins)
  }
  if (raw.trustedNotifications !== undefined) {
    out.trustedNotifications = parseTrustedNotifications(raw.trustedNotifications)
  }
  if (raw.replyStyle !== undefined) out.replyStyle = parseReplyStyle(raw.replyStyle)
  if (raw.safetyMode !== undefined) out.safetyMode = parseSafetyMode(raw.safetyMode)
  if (raw.timeoutSec !== undefined) {
    out.timeoutSec = parseNumberRange(
      raw.timeoutSec,
      'timeoutSec',
      MIN_TASK_TIMEOUT_SEC,
      MAX_TASK_TIMEOUT_SEC
    )
  }
  if (raw.maxConcurrency !== undefined) {
    out.maxConcurrency = parseNumberRange(raw.maxConcurrency, 'maxConcurrency', 1, 10)
  }
  if (raw.maxHistoryTurns !== undefined) {
    out.maxHistoryTurns = parseNumberRange(raw.maxHistoryTurns, 'maxHistoryTurns', 1, 50)
  }
  return out
}

export function validateTestConnectionInput(raw: unknown): TestConnectionInput {
  if (!isRecord(raw)) {
    throw new ValidationError('Test connection payload must be an object.')
  }
  const domain = parseDomain(raw.domain)
  const appId = requireString(raw, 'appId', 128)
  const appSecret = optionalString(raw, 'appSecret', 256)?.trim()
  const botId = optionalString(raw, 'botId', 64)?.trim()
  if (!appSecret && !botId) {
    throw new ValidationError('Either "appSecret" or "botId" is required.')
  }
  return { domain, appId, appSecret, botId }
}

export function validateIdInput(raw: unknown): { id: string } {
  if (!isRecord(raw)) throw new ValidationError('Payload must be an object.')
  return { id: requireString(raw, 'id', 64) }
}

export function validateToggleInput(raw: unknown): { id: string; enabled: boolean } {
  if (!isRecord(raw)) throw new ValidationError('Payload must be an object.')
  const id = requireString(raw, 'id', 64)
  if (typeof raw.enabled !== 'boolean') {
    throw new ValidationError('Field "enabled" must be boolean.')
  }
  return { id, enabled: raw.enabled }
}

export function validateListBotChatsInput(raw: unknown): ListBotChatsInput {
  if (!isRecord(raw)) throw new ValidationError('Chat list payload must be an object.')
  const botId = requireString(raw, 'botId', 64)
  const query = raw.query === undefined ? undefined : optionalString(raw, 'query', 100)?.trim()
  const page =
    raw.page === undefined
      ? undefined
      : parseNumberRange(raw.page, 'page', 1, 10_000)
  const pageSize =
    raw.pageSize === undefined
      ? undefined
      : parseNumberRange(raw.pageSize, 'pageSize', 1, 50)
  return {
    botId,
    ...(query !== undefined ? { query } : {}),
    ...(page !== undefined ? { page } : {}),
    ...(pageSize !== undefined ? { pageSize } : {})
  }
}
