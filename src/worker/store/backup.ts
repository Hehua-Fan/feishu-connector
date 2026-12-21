import type { BotConfig, BotCreateInput, BotUpdateInput } from '../../shared/types'

export const BACKUP_SCHEMA_VERSION = 1
export const MAX_BACKUP_BYTES = 256 * 1024

const FORBIDDEN_FIELDS = [
  'appSecret',
  'verificationToken',
  'encryptKey',
  'hasSecret',
  'hasVerificationToken',
  'hasEncryptKey'
] as const

export interface SanitizedBotBackup {
  name: string
  description?: string
  domain: BotConfig['domain']
  appId: string
  enabled: boolean
  systemPrompt: string
  agentId: string
  model?: string
  environment?: string
  workspaceId?: string
  cwd: string
  contextDir?: string
  triggers: BotConfig['triggers']
  replyFormat?: BotConfig['replyFormat']
  reactionEnabled?: boolean
  cotProgressEnabled?: boolean
  proactiveAlerts?: boolean
  shareGroupSession?: boolean
  imageSshHost?: string
  historyContextEnabled?: boolean
  historyMaxMessages?: number
  followUpHistoryEnabled?: boolean
  followUpHistoryMaxMessages?: number
  historyMaxCharsPerMessage?: number
  ignoreOfflineMessages?: boolean
  autoArtifactOnLongReply: boolean
  showModelAndDuration?: boolean
  hideCardHeader?: boolean
  replyStyle: BotConfig['replyStyle']
  safetyMode: BotConfig['safetyMode']
  timeoutSec: number
  maxConcurrency: number
  maxHistoryTurns: number
}

export interface BackupPayload {
  schemaVersion: typeof BACKUP_SCHEMA_VERSION
  exportedAt: string
  bots: SanitizedBotBackup[]
}

export interface BackupImportPlan {
  added: string[]
  updated: string[]
  creates: BotCreateInput[]
  updates: BotUpdateInput[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

export function exportSanitizedBackup(bots: readonly BotConfig[]): BackupPayload {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    bots: bots.map((b) => ({
      name: b.name,
      ...(b.description ? { description: b.description } : {}),
      domain: b.domain,
      appId: b.appId,
      enabled: b.enabled,
      systemPrompt: b.systemPrompt,
      agentId: b.agentId,
      ...(b.model ? { model: b.model } : {}),
      ...(b.environment ? { environment: b.environment } : {}),
      ...(b.workspaceId ? { workspaceId: b.workspaceId } : {}),
      cwd: b.cwd,
      ...(b.contextDir ? { contextDir: b.contextDir } : {}),
      triggers: {
        ...b.triggers,
        allowUsers: [...b.triggers.allowUsers],
        allowChats: [...b.triggers.allowChats],
        denyUsers: [...b.triggers.denyUsers],
        denyChats: [...b.triggers.denyChats],
        adminUsers: [...b.triggers.adminUsers]
      },
      ...(b.replyFormat ? { replyFormat: b.replyFormat } : {}),
      ...(b.reactionEnabled !== undefined ? { reactionEnabled: b.reactionEnabled } : {}),
      ...(b.cotProgressEnabled !== undefined ? { cotProgressEnabled: b.cotProgressEnabled } : {}),
      ...(b.proactiveAlerts !== undefined ? { proactiveAlerts: b.proactiveAlerts } : {}),
      ...(b.shareGroupSession !== undefined ? { shareGroupSession: b.shareGroupSession } : {}),
      ...(b.imageSshHost ? { imageSshHost: b.imageSshHost } : {}),
      ...(b.historyContextEnabled !== undefined ? { historyContextEnabled: b.historyContextEnabled } : {}),
      ...(b.historyMaxMessages !== undefined ? { historyMaxMessages: b.historyMaxMessages } : {}),
      ...(b.followUpHistoryEnabled !== undefined ? { followUpHistoryEnabled: b.followUpHistoryEnabled } : {}),
      ...(b.followUpHistoryMaxMessages !== undefined ? { followUpHistoryMaxMessages: b.followUpHistoryMaxMessages } : {}),
      ...(b.historyMaxCharsPerMessage !== undefined ? { historyMaxCharsPerMessage: b.historyMaxCharsPerMessage } : {}),
      ...(b.ignoreOfflineMessages !== undefined ? { ignoreOfflineMessages: b.ignoreOfflineMessages } : {}),
      autoArtifactOnLongReply: b.autoArtifactOnLongReply,
      ...(b.showModelAndDuration !== undefined ? { showModelAndDuration: b.showModelAndDuration } : {}),
      ...(b.hideCardHeader !== undefined ? { hideCardHeader: b.hideCardHeader } : {}),
      replyStyle: b.replyStyle,
      safetyMode: b.safetyMode,
      timeoutSec: b.timeoutSec,
      maxConcurrency: b.maxConcurrency,
      maxHistoryTurns: b.maxHistoryTurns
    }))
  }
}

export function parseBackupJson(rawText: string): { ok: true; payload: BackupPayload } | { ok: false; error: string } {
  const bytes = Buffer.byteLength(rawText, 'utf8')
  if (bytes > MAX_BACKUP_BYTES) {
    return { ok: false, error: `Backup file too large (${bytes} bytes > ${MAX_BACKUP_BYTES}).` }
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    return { ok: false, error: 'Invalid JSON syntax.' }
  }
  if (!isRecord(parsed)) {
    return { ok: false, error: 'Backup payload must be a JSON object.' }
  }
  if (parsed.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    return { ok: false, error: `Unsupported schemaVersion: ${String(parsed.schemaVersion)}` }
  }
  if (!Array.isArray(parsed.bots)) {
    return { ok: false, error: 'Backup payload missing bots array.' }
  }
  if (parsed.bots.length > 50) {
    return { ok: false, error: 'Too many bots in backup (max 50).' }
  }
  const cleanBots: SanitizedBotBackup[] = []
  for (const [idx, item] of parsed.bots.entries()) {
    if (!isRecord(item)) {
      return { ok: false, error: `bots[${idx}] must be an object.` }
    }
    for (const field of FORBIDDEN_FIELDS) {
      if (field in item) {
        return { ok: false, error: `Refused backup containing forbidden secret field: ${field}` }
      }
    }
    const appId = typeof item.appId === 'string' ? item.appId.trim() : ''
    const name = typeof item.name === 'string' ? item.name.trim() : ''
    if (!appId || !name) {
      return { ok: false, error: `bots[${idx}] missing required name or appId.` }
    }
    const triggers = isRecord(item.triggers) ? item.triggers : {}
    const strArr = (v: unknown): string[] =>
      Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && x.trim() !== '').map((x) => x.trim()) : []
    cleanBots.push({
      name,
      ...(typeof item.description === 'string' ? { description: item.description } : {}),
      domain: item.domain === 'lark' ? 'lark' : 'feishu',
      appId,
      enabled: item.enabled === true,
      systemPrompt: typeof item.systemPrompt === 'string' ? item.systemPrompt : '',
      agentId: typeof item.agentId === 'string' ? item.agentId : '',
      ...(typeof item.model === 'string' ? { model: item.model } : {}),
      ...(typeof item.environment === 'string' ? { environment: item.environment } : {}),
      ...(typeof item.workspaceId === 'string' ? { workspaceId: item.workspaceId } : {}),
      cwd: typeof item.cwd === 'string' ? item.cwd : '',
      ...(typeof item.contextDir === 'string' ? { contextDir: item.contextDir } : {}),
      triggers: {
        replyAllP2P: triggers.replyAllP2P !== false,
        groupRequireMention: triggers.groupRequireMention !== false,
        whitelistOnly: triggers.whitelistOnly !== false,
        allowUsers: strArr(triggers.allowUsers),
        allowChats: strArr(triggers.allowChats),
        denyUsers: strArr(triggers.denyUsers),
        denyChats: strArr(triggers.denyChats),
        adminUsers: strArr(triggers.adminUsers)
      },
      ...(item.replyFormat === 'card' || item.replyFormat === 'markdown' || item.replyFormat === 'text'
        ? { replyFormat: item.replyFormat }
        : {}),
      ...(typeof item.reactionEnabled === 'boolean' ? { reactionEnabled: item.reactionEnabled } : {}),
      ...(typeof item.cotProgressEnabled === 'boolean' ? { cotProgressEnabled: item.cotProgressEnabled } : {}),
      ...(typeof item.proactiveAlerts === 'boolean' ? { proactiveAlerts: item.proactiveAlerts } : {}),
      ...(typeof item.shareGroupSession === 'boolean' ? { shareGroupSession: item.shareGroupSession } : {}),
      ...(typeof item.imageSshHost === 'string' ? { imageSshHost: item.imageSshHost } : {}),
      ...(typeof item.historyContextEnabled === 'boolean' ? { historyContextEnabled: item.historyContextEnabled } : {}),
      ...(typeof item.historyMaxMessages === 'number' ? { historyMaxMessages: item.historyMaxMessages } : {}),
      ...(typeof item.followUpHistoryEnabled === 'boolean' ? { followUpHistoryEnabled: item.followUpHistoryEnabled } : {}),
      ...(typeof item.followUpHistoryMaxMessages === 'number' ? { followUpHistoryMaxMessages: item.followUpHistoryMaxMessages } : {}),
      ...(typeof item.historyMaxCharsPerMessage === 'number' ? { historyMaxCharsPerMessage: item.historyMaxCharsPerMessage } : {}),
      ...(typeof item.ignoreOfflineMessages === 'boolean' ? { ignoreOfflineMessages: item.ignoreOfflineMessages } : {}),
      autoArtifactOnLongReply: item.autoArtifactOnLongReply !== false,
      ...(typeof item.showModelAndDuration === 'boolean' ? { showModelAndDuration: item.showModelAndDuration } : {}),
      ...(typeof item.hideCardHeader === 'boolean' ? { hideCardHeader: item.hideCardHeader } : {}),
      replyStyle: item.replyStyle === 'once' ? 'once' : 'stream',
      safetyMode:
        item.safetyMode === 'read-only' || item.safetyMode === 'full' ? item.safetyMode : 'confirm',
      timeoutSec: typeof item.timeoutSec === 'number' && Number.isFinite(item.timeoutSec) ? item.timeoutSec : 600,
      maxConcurrency: typeof item.maxConcurrency === 'number' && Number.isFinite(item.maxConcurrency) ? item.maxConcurrency : 2,
      maxHistoryTurns: typeof item.maxHistoryTurns === 'number' && Number.isFinite(item.maxHistoryTurns) ? item.maxHistoryTurns : 12
    })
  }

  return {
    ok: true,
    payload: {
      schemaVersion: BACKUP_SCHEMA_VERSION,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : '',
      bots: cleanBots
    }
  }
}

export function planBackupImport(
  existing: readonly BotConfig[],
  payload: BackupPayload
): BackupImportPlan {
  const byAppId = new Map<string, BotConfig>()
  for (const b of existing) {
    byAppId.set(`${b.domain}:${b.appId}`, b)
  }

  const added: string[] = []
  const updated: string[] = []
  const creates: BotCreateInput[] = []
  const updates: BotUpdateInput[] = []

  for (const incoming of payload.bots) {
    const match = byAppId.get(`${incoming.domain}:${incoming.appId}`)
    if (match) {
      updated.push(`${incoming.name} (${incoming.appId})`)
      updates.push({
        id: match.id,
        ...incoming
      })
    } else {
      added.push(`${incoming.name} (${incoming.appId})`)
      creates.push({
        ...incoming,
        appSecret: '',
        enabled: false
      })
    }
  }

  return { added, updated, creates, updates }
}
