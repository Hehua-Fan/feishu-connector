import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import type { OrcaWorkerApi } from 'orca/worker'
import {
  DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT,
  MAX_CHAT_CONTEXT_MESSAGE_LIMIT,
  DEFAULT_HISTORY_MAX_CHARS_PER_MESSAGE,
  MAX_HISTORY_MAX_CHARS_PER_MESSAGE,
  MIN_HISTORY_MAX_CHARS_PER_MESSAGE,
  DEFAULT_TASK_TIMEOUT_SEC,
  MAX_TASK_TIMEOUT_SEC,
  MIN_TASK_TIMEOUT_SEC,
  type BotConfig,
  type BotCreateInput,
  type BotSecretMask,
  type BotStats,
  type BotUpdateInput
} from '../../shared/types'
import { migrateTrustedNotificationToPlugin } from '../../shared/trustedSenders'
import { callHostWithRetry } from './hostCall'
import type { LogStore } from './logStore'

const BOTS_STORAGE_KEY = 'fab:bots:v1'
const BOTS_META_STORAGE_KEY = 'fab:bots:meta:v1'
const STATS_STORAGE_KEY = 'fab:stats:v1'

// Orca storage is namespaced by the plugin id (dev-loaded plugins even use a
// `local.` prefix), so an app update or a dev/installed switch can point the
// worker at a fresh, empty store. Keep a small 0600 mirror in the user's home
// directory so bot configuration survives that namespacing change.
const BOTS_MIRROR_FILE = path.join(os.homedir(), '.feishu-connector', 'bots.json')

function clampHistoryCount(value: unknown): number {
  const num = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT
  return Math.min(MAX_CHAT_CONTEXT_MESSAGE_LIMIT, Math.max(1, num))
}

function clampHistoryChars(value: unknown): number {
  const num = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : DEFAULT_HISTORY_MAX_CHARS_PER_MESSAGE
  return Math.min(MAX_HISTORY_MAX_CHARS_PER_MESSAGE, Math.max(MIN_HISTORY_MAX_CHARS_PER_MESSAGE, num))
}

export interface BotSecrets {
  appSecret: string
  verificationToken?: string
  encryptKey?: string
}

export function maskSecret(value: string | null | undefined): string {
  if (!value) return ''
  const trimmed = value.trim()
  if (trimmed.length <= 6) return '••••••'
  return `${trimmed.slice(0, 3)}••••••${trimmed.slice(-3)}`
}

export function todayDateString(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function createEmptyStats(): BotStats {
  return {
    todayDate: todayDateString(),
    todayMessages: 0,
    totalTasks: 0,
    successTasks: 0,
    failedTasks: 0,
    avgDurationMs: 0
  }
}

export class BotStore {
  private bots = new Map<string, BotConfig>()
  private stats = new Map<string, BotStats>()
  private secretMasks = new Map<string, BotSecretMask>()
  private readonly orca: OrcaWorkerApi
  private readonly logs: LogStore

  constructor(orca: OrcaWorkerApi, logs: LogStore) {
    this.orca = orca
    this.logs = logs
  }

  private secretKey(botId: string, field: 'appSecret' | 'verificationToken' | 'encryptKey'): string {
    return `fab:bot:${botId}:${field}`
  }

  private normalizeConfig(raw: unknown): BotConfig | null {
    if (!raw || typeof raw !== 'object') return null
    const cfg = raw as BotConfig
    if (typeof cfg.id !== 'string' || cfg.id.length === 0) return null
    const storedTimeout = Number(cfg.timeoutSec)
    // 120 was the old built-in default. Existing bots otherwise keep timing out
    // much sooner than the new 10-minute default.
    const timeoutSec =
      storedTimeout === 120 || !Number.isFinite(storedTimeout)
        ? DEFAULT_TASK_TIMEOUT_SEC
        : Math.min(MAX_TASK_TIMEOUT_SEC, Math.max(MIN_TASK_TIMEOUT_SEC, Math.round(storedTimeout)))
    const migrated = migrateTrustedNotificationToPlugin(
      cfg.triggers,
      cfg.trustedNotifications,
      cfg.plugins
    )
    return {
      ...cfg,
      model: cfg.model ?? '',
      environment: cfg.environment?.trim() || 'local',
      workspaceId: cfg.workspaceId ?? '',
      contextDir: cfg.contextDir ?? '',
      replyFormat: cfg.replyFormat ?? 'card',
      cotProgressEnabled: cfg.cotProgressEnabled ?? false,
      reactionEnabled: cfg.reactionEnabled ?? true,
      proactiveAlerts: cfg.proactiveAlerts ?? true,
      shareGroupSession: cfg.shareGroupSession === true,
      autoFetchThreadContext: cfg.autoFetchThreadContext ?? true,
      chatContextMessageLimit: cfg.chatContextMessageLimit ?? DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT,
      historyContextEnabled: cfg.historyContextEnabled ?? cfg.autoFetchThreadContext ?? true,
      historyMaxMessages: clampHistoryCount(
        cfg.historyMaxMessages ?? cfg.chatContextMessageLimit ?? DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT
      ),
      followUpHistoryEnabled: cfg.followUpHistoryEnabled ?? cfg.autoFetchThreadContext ?? true,
      followUpHistoryMaxMessages: clampHistoryCount(
        cfg.followUpHistoryMaxMessages ??
          cfg.chatContextMessageLimit ??
          DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT
      ),
      historyMaxCharsPerMessage: clampHistoryChars(cfg.historyMaxCharsPerMessage),
      ignoreOfflineMessages: cfg.ignoreOfflineMessages ?? true,
      autoArtifactOnLongReply: cfg.autoArtifactOnLongReply ?? true,
      showModelAndDuration: cfg.showModelAndDuration ?? true,
      hideCardHeader: cfg.hideCardHeader ?? true,
      timeoutSec,
      triggers: migrated.triggers,
      plugins: migrated.plugins,
      trustedNotifications: undefined
    }
  }

  async load(): Promise<void> {
    let storedBots: BotConfig[] = []
    let storedSavedAt = 0

    if (this.orca.host.has('storage.get')) {
      try {
        const res = await callHostWithRetry(() =>
          this.orca.host.call('storage.get', { key: BOTS_STORAGE_KEY })
        )
        if (Array.isArray(res.value)) {
          storedBots = res.value as unknown as BotConfig[]
        }
      } catch (err) {
        this.logs.error('store', `Failed to load bots from storage: ${String(err)}`)
      }

      try {
        const metaRes = await callHostWithRetry(() =>
          this.orca.host.call('storage.get', { key: BOTS_META_STORAGE_KEY })
        )
        const savedAt = (metaRes.value as { savedAt?: unknown } | null)?.savedAt
        if (typeof savedAt === 'number' && Number.isFinite(savedAt)) storedSavedAt = savedAt
      } catch {
        // Older installs have no meta key; the mirror below still restores them.
      }

      try {
        const statsRes = await callHostWithRetry(() =>
          this.orca.host.call('storage.get', { key: STATS_STORAGE_KEY })
        )
        if (statsRes.value && typeof statsRes.value === 'object' && !Array.isArray(statsRes.value)) {
          const obj = statsRes.value as unknown as Record<string, BotStats>
          for (const [id, st] of Object.entries(obj)) {
            if (st && typeof st === 'object') {
              this.stats.set(id, this.rolloverStats(st))
            }
          }
        }
      } catch (err) {
        this.logs.warn('store', `Failed to load stats from storage: ${String(err)}`)
      }
    }

    const mirror = await this.readBotsMirror()
    const useMirror =
      mirror !== null &&
      mirror.bots.length > 0 &&
      (storedBots.length === 0 || mirror.savedAt > storedSavedAt)
    const source = useMirror ? mirror.bots : storedBots

    for (const raw of source) {
      const cfg = this.normalizeConfig(raw)
      if (cfg) this.bots.set(cfg.id, cfg)
    }

    if (useMirror) {
      this.logs.info(
        'store',
        `Restored ${this.bots.size} bot(s) from ${BOTS_MIRROR_FILE}`
      )
      // Re-sync the host store so a later load sees the same snapshot.
      await this.saveBots().catch((err) => {
        this.logs.warn('store', `Failed to re-sync restored bots: ${String(err)}`)
      })
    }

    for (const bot of this.bots.values()) {
      await this.refreshSecretMask(bot.id)
    }
  }

  private rolloverStats(st: BotStats): BotStats {
    const today = todayDateString()
    if (st.todayDate !== today) {
      return { ...st, todayDate: today, todayMessages: 0 }
    }
    return st
  }

  private async readBotsMirror(): Promise<{ savedAt: number; bots: BotConfig[] } | null> {
    try {
      const raw = await readFile(BOTS_MIRROR_FILE, 'utf8')
      const parsed = JSON.parse(raw) as { savedAt?: unknown; bots?: unknown }
      if (!Array.isArray(parsed.bots)) return null
      return {
        savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : 0,
        bots: parsed.bots as BotConfig[]
      }
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
        this.logs.warn('store', `Failed to read bot mirror: ${String(err)}`)
      }
      return null
    }
  }

  private async writeBotsMirror(bots: BotConfig[], savedAt: number): Promise<void> {
    try {
      const dir = path.dirname(BOTS_MIRROR_FILE)
      await mkdir(dir, { recursive: true, mode: 0o700 })
      const tmp = `${BOTS_MIRROR_FILE}.${process.pid}.tmp`
      await writeFile(
        tmp,
        JSON.stringify({ version: 1, savedAt, bots }),
        { encoding: 'utf8', mode: 0o600 }
      )
      await rename(tmp, BOTS_MIRROR_FILE)
    } catch (err) {
      this.logs.warn('store', `Failed to write bot mirror: ${String(err)}`)
    }
  }

  private async saveBots(): Promise<void> {
    const list = JSON.parse(JSON.stringify(Array.from(this.bots.values()))) as BotConfig[]
    const savedAt = Date.now()

    if (this.orca.host.has('storage.set')) {
      try {
        await callHostWithRetry(() =>
          this.orca.host.call('storage.set', {
            key: BOTS_STORAGE_KEY,
            value: list as unknown as import('orca/worker').JsonValue
          })
        )
        await callHostWithRetry(() =>
          this.orca.host.call('storage.set', {
            key: BOTS_META_STORAGE_KEY,
            value: { savedAt } as unknown as import('orca/worker').JsonValue
          })
        )
      } catch (err) {
        this.logs.error('store', `Failed to save bots to Orca storage: ${String(err)}`)
      }
    }

    await this.writeBotsMirror(list, savedAt)
  }

  private async saveStats(): Promise<void> {
    if (!this.orca.host.has('storage.set')) return
    const obj: Record<string, BotStats> = {}
    for (const [id, st] of this.stats.entries()) {
      obj[id] = st
    }
    const cleanObj = JSON.parse(JSON.stringify(obj))
    await callHostWithRetry(() =>
      this.orca.host.call('storage.set', {
        key: STATS_STORAGE_KEY,
        value: cleanObj as import('orca/worker').JsonValue
      })
    )
  }

  listConfigs(): BotConfig[] {
    return Array.from(this.bots.values()).sort((a, b) => a.createdAt - b.createdAt)
  }

  getConfig(id: string): BotConfig | undefined {
    return this.bots.get(id)
  }

  getStats(id: string): BotStats {
    const existing = this.stats.get(id)
    if (!existing) {
      const fresh = createEmptyStats()
      this.stats.set(id, fresh)
      return fresh
    }
    const rolled = this.rolloverStats(existing)
    this.stats.set(id, rolled)
    return rolled
  }

  getSecretMask(id: string): BotSecretMask {
    return (
      this.secretMasks.get(id) ?? {
        hasAppSecret: false,
        appSecretMasked: '',
        hasVerificationToken: false,
        verificationTokenMasked: '',
        hasEncryptKey: false,
        encryptKeyMasked: ''
      }
    )
  }

  async getSecrets(botId: string): Promise<BotSecrets | null> {
    if (!this.orca.host.has('secrets.get')) return null
    const [appSecretRes, vtRes, ekRes] = await Promise.all([
      callHostWithRetry(() =>
        this.orca.host.call('secrets.get', { key: this.secretKey(botId, 'appSecret') })
      ),
      callHostWithRetry(() =>
        this.orca.host.call('secrets.get', { key: this.secretKey(botId, 'verificationToken') })
      ),
      callHostWithRetry(() =>
        this.orca.host.call('secrets.get', { key: this.secretKey(botId, 'encryptKey') })
      )
    ])

    const appSecret = appSecretRes.value ?? ''
    if (!appSecret) return null

    this.logs.registerSecret(appSecret)
    if (vtRes.value) this.logs.registerSecret(vtRes.value)
    if (ekRes.value) this.logs.registerSecret(ekRes.value)

    return {
      appSecret,
      verificationToken: vtRes.value ?? undefined,
      encryptKey: ekRes.value ?? undefined
    }
  }

  async refreshSecretMask(botId: string): Promise<BotSecretMask> {
    if (!this.orca.host.has('secrets.get')) {
      return this.getSecretMask(botId)
    }
    try {
      const [appSecretRes, vtRes, ekRes] = await Promise.all([
        callHostWithRetry(() =>
          this.orca.host.call('secrets.get', { key: this.secretKey(botId, 'appSecret') })
        ),
        callHostWithRetry(() =>
          this.orca.host.call('secrets.get', { key: this.secretKey(botId, 'verificationToken') })
        ),
        callHostWithRetry(() =>
          this.orca.host.call('secrets.get', { key: this.secretKey(botId, 'encryptKey') })
        )
      ])
      if (appSecretRes.value) this.logs.registerSecret(appSecretRes.value)
      if (vtRes.value) this.logs.registerSecret(vtRes.value)
      if (ekRes.value) this.logs.registerSecret(ekRes.value)

      const mask: BotSecretMask = {
        hasAppSecret: Boolean(appSecretRes.value),
        appSecretMasked: maskSecret(appSecretRes.value),
        hasVerificationToken: Boolean(vtRes.value),
        verificationTokenMasked: maskSecret(vtRes.value),
        hasEncryptKey: Boolean(ekRes.value),
        encryptKeyMasked: maskSecret(ekRes.value)
      }
      this.secretMasks.set(botId, mask)
      return mask
    } catch {
      return this.getSecretMask(botId)
    }
  }

  private async writeSecret(
    botId: string,
    field: 'appSecret' | 'verificationToken' | 'encryptKey',
    value: string | undefined
  ): Promise<void> {
    if (value === undefined) return
    const key = this.secretKey(botId, field)
    if (value.trim().length === 0) {
      if (this.orca.host.has('secrets.delete')) {
        await callHostWithRetry(() => this.orca.host.call('secrets.delete', { key }))
      }
      return
    }
    this.logs.registerSecret(value)
    if (!this.orca.host.has('secrets.set')) {
      throw Object.assign(new Error('Host does not support secrets.set'), { code: 'unavailable' })
    }
    await callHostWithRetry(() =>
      this.orca.host.call('secrets.set', { key, value: value.trim() })
    )
  }

  async create(input: BotCreateInput): Promise<BotConfig> {
    const now = Date.now()
    const id = randomUUID()
    const migrated = migrateTrustedNotificationToPlugin(
      input.triggers,
      input.trustedNotifications,
      input.plugins
    )
    const config: BotConfig = {
      id,
      name: input.name,
      description: input.description ?? '',
      avatarDataUri: input.avatarDataUri,
      botOpenId: input.botOpenId,
      domain: input.domain,
      appId: input.appId,
      enabled: input.enabled ?? false,
      systemPrompt: input.systemPrompt ?? '',
      agentId: input.agentId ?? '',
      model: input.model ?? '',
      environment: input.environment?.trim() || 'local',
      workspaceId: input.workspaceId ?? '',
      cwd: input.cwd ?? '',
      contextDir: input.contextDir ?? '',
      triggers: migrated.triggers,
      replyFormat: input.replyFormat ?? 'card',
      cotProgressEnabled: input.cotProgressEnabled ?? false,
      reactionEnabled: input.reactionEnabled ?? true,
      proactiveAlerts: input.proactiveAlerts ?? true,
      shareGroupSession: input.shareGroupSession ?? false,
      imageSshHost: input.imageSshHost,
      autoFetchThreadContext: input.autoFetchThreadContext ?? true,
      chatContextMessageLimit: input.chatContextMessageLimit ?? DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT,
      historyContextEnabled: input.historyContextEnabled ?? input.autoFetchThreadContext ?? true,
      historyMaxMessages: clampHistoryCount(
        input.historyMaxMessages ?? input.chatContextMessageLimit ?? DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT
      ),
      followUpHistoryEnabled: input.followUpHistoryEnabled ?? input.autoFetchThreadContext ?? true,
      followUpHistoryMaxMessages: clampHistoryCount(
        input.followUpHistoryMaxMessages ??
          input.chatContextMessageLimit ??
          DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT
      ),
      historyMaxCharsPerMessage: clampHistoryChars(input.historyMaxCharsPerMessage),
      ignoreOfflineMessages: input.ignoreOfflineMessages ?? true,
      autoArtifactOnLongReply: input.autoArtifactOnLongReply ?? true,
      showModelAndDuration: input.showModelAndDuration ?? true,
      hideCardHeader: input.hideCardHeader ?? true,
      ...(migrated.plugins ? { plugins: migrated.plugins } : {}),
      replyStyle: input.replyStyle ?? 'stream',
      safetyMode: input.safetyMode ?? 'confirm',
      timeoutSec: input.timeoutSec ?? DEFAULT_TASK_TIMEOUT_SEC,
      maxConcurrency: input.maxConcurrency ?? 2,
      maxHistoryTurns: input.maxHistoryTurns ?? 10,
      createdAt: now,
      updatedAt: now
    }

    await this.writeSecret(id, 'appSecret', input.appSecret)
    if (input.verificationToken) {
      await this.writeSecret(id, 'verificationToken', input.verificationToken)
    }
    if (input.encryptKey) {
      await this.writeSecret(id, 'encryptKey', input.encryptKey)
    }

    this.bots.set(id, config)
    this.stats.set(id, createEmptyStats())
    await Promise.all([this.saveBots(), this.saveStats(), this.refreshSecretMask(id)])
    return config
  }

  async update(input: BotUpdateInput): Promise<BotConfig> {
    const existing = this.bots.get(input.id)
    if (!existing) {
      throw Object.assign(new Error(`Bot not found: ${input.id}`), { code: 'invalid_params' })
    }

    const nextTriggers = input.triggers
      ? { ...existing.triggers, ...input.triggers }
      : existing.triggers
    const nextTrusted = input.trustedNotifications
    const nextPlugins = input.plugins !== undefined ? input.plugins : existing.plugins
    const migrated = migrateTrustedNotificationToPlugin(nextTriggers, nextTrusted, nextPlugins)

    const updated: BotConfig = {
      ...existing,
      name: input.name ?? existing.name,
      description: input.description ?? existing.description,
      avatarDataUri: input.avatarDataUri !== undefined ? input.avatarDataUri : existing.avatarDataUri,
      botOpenId: input.botOpenId !== undefined ? input.botOpenId : existing.botOpenId,
      domain: input.domain ?? existing.domain,
      appId: input.appId ?? existing.appId,
      enabled: input.enabled ?? existing.enabled,
      systemPrompt: input.systemPrompt ?? existing.systemPrompt,
      agentId: input.agentId !== undefined ? input.agentId : existing.agentId,
      model: input.model !== undefined ? input.model : existing.model,
      environment: input.environment !== undefined ? (input.environment.trim() || 'local') : (existing.environment || 'local'),
      workspaceId: input.workspaceId !== undefined ? input.workspaceId : existing.workspaceId,
      cwd: input.cwd ?? existing.cwd,
      contextDir: input.contextDir !== undefined ? input.contextDir : existing.contextDir,
      triggers: migrated.triggers,
      replyFormat: input.replyFormat ?? existing.replyFormat ?? 'card',
      cotProgressEnabled: input.cotProgressEnabled ?? existing.cotProgressEnabled ?? false,
      reactionEnabled:
        input.reactionEnabled !== undefined ? input.reactionEnabled : (existing.reactionEnabled ?? true),
      proactiveAlerts:
        input.proactiveAlerts !== undefined ? input.proactiveAlerts : (existing.proactiveAlerts ?? true),
      shareGroupSession: input.shareGroupSession ?? existing.shareGroupSession ?? false,
      imageSshHost: input.imageSshHost ?? (input.environment !== undefined && input.environment !== existing.environment ? '' : existing.imageSshHost),
      autoFetchThreadContext:
        input.autoFetchThreadContext !== undefined
          ? input.autoFetchThreadContext
          : (existing.autoFetchThreadContext ?? true),
      chatContextMessageLimit:
        input.chatContextMessageLimit ?? existing.chatContextMessageLimit ?? DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT,
      historyContextEnabled:
        input.historyContextEnabled ??
        existing.historyContextEnabled ??
        existing.autoFetchThreadContext ??
        true,
      historyMaxMessages: clampHistoryCount(
        input.historyMaxMessages ??
          existing.historyMaxMessages ??
          existing.chatContextMessageLimit ??
          DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT
      ),
      followUpHistoryEnabled:
        input.followUpHistoryEnabled ??
        existing.followUpHistoryEnabled ??
        existing.autoFetchThreadContext ??
        true,
      followUpHistoryMaxMessages: clampHistoryCount(
        input.followUpHistoryMaxMessages ??
          existing.followUpHistoryMaxMessages ??
          existing.chatContextMessageLimit ??
          DEFAULT_CHAT_CONTEXT_MESSAGE_LIMIT
      ),
      historyMaxCharsPerMessage:
        input.historyMaxCharsPerMessage !== undefined
          ? clampHistoryChars(input.historyMaxCharsPerMessage)
          : clampHistoryChars(existing.historyMaxCharsPerMessage),
      ignoreOfflineMessages:
        input.ignoreOfflineMessages !== undefined
          ? input.ignoreOfflineMessages
          : (existing.ignoreOfflineMessages ?? true),
      autoArtifactOnLongReply:
        input.autoArtifactOnLongReply !== undefined
          ? input.autoArtifactOnLongReply
          : (existing.autoArtifactOnLongReply ?? true),
      showModelAndDuration:
        input.showModelAndDuration !== undefined
          ? input.showModelAndDuration
          : (existing.showModelAndDuration ?? true),
      hideCardHeader:
        input.hideCardHeader !== undefined
          ? input.hideCardHeader
          : (existing.hideCardHeader ?? true),
      plugins: migrated.plugins,
      trustedNotifications: undefined,
      replyStyle: input.replyStyle ?? existing.replyStyle,
      safetyMode: input.safetyMode ?? existing.safetyMode,
      timeoutSec: input.timeoutSec ?? existing.timeoutSec,
      maxConcurrency: input.maxConcurrency ?? existing.maxConcurrency,
      maxHistoryTurns: input.maxHistoryTurns ?? existing.maxHistoryTurns,
      updatedAt: Date.now()
    }

    if (input.appSecret && input.appSecret.trim().length > 0) {
      await this.writeSecret(input.id, 'appSecret', input.appSecret)
    }
    if (input.verificationToken !== undefined) {
      await this.writeSecret(input.id, 'verificationToken', input.verificationToken)
    }
    if (input.encryptKey !== undefined) {
      await this.writeSecret(input.id, 'encryptKey', input.encryptKey)
    }

    this.bots.set(input.id, updated)
    await Promise.all([this.saveBots(), this.refreshSecretMask(input.id)])
    return updated
  }

  async delete(id: string): Promise<void> {
    this.bots.delete(id)
    this.stats.delete(id)
    this.secretMasks.delete(id)
    if (this.orca.host.has('secrets.delete')) {
      await Promise.all([
        callHostWithRetry(() =>
          this.orca.host.call('secrets.delete', { key: this.secretKey(id, 'appSecret') })
        ).catch(() => undefined),
        callHostWithRetry(() =>
          this.orca.host.call('secrets.delete', { key: this.secretKey(id, 'verificationToken') })
        ).catch(() => undefined),
        callHostWithRetry(() =>
          this.orca.host.call('secrets.delete', { key: this.secretKey(id, 'encryptKey') })
        ).catch(() => undefined)
      ])
    }
    await Promise.all([this.saveBots(), this.saveStats()])
  }

  async recordMessageReceived(botId: string): Promise<BotStats> {
    const st = this.getStats(botId)
    st.todayMessages += 1
    this.stats.set(botId, st)
    await this.saveStats().catch(() => undefined)
    return st
  }

  async recordTaskCompleted(botId: string, ok: boolean, durationMs: number): Promise<BotStats> {
    const st = this.getStats(botId)
    const prevTotal = st.totalTasks
    st.totalTasks += 1
    if (ok) st.successTasks += 1
    else st.failedTasks += 1
    st.avgDurationMs = Math.round((st.avgDurationMs * prevTotal + durationMs) / st.totalTasks)
    this.stats.set(botId, st)
    await this.saveStats().catch(() => undefined)
    return st
  }
}
