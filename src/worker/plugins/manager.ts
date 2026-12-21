import { copyFile, mkdir, readdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import type {
  BotConfig,
  BotRuntimeStatus,
  BotStats,
  BridgePluginHookName,
  BridgePluginMeta,
  FeishuChatType,
  LogLevel,
  ReplyFormat,
  SafetyMode
} from '../../shared/types'
import { findBinary, spawnCli } from '../agents/cliRunner'
import type { AgentProcessStep } from '../agents/types'
import type { LogStore } from '../store/logStore'
import {
  parseSlashCommand,
  type BridgeEventName,
  type BridgePlugin,
  type BeforeMessageParseContext,
  type CardActionHookContext,
  type PluginBaseContext,
  type PluginExecResult,
  type PluginLifecycleContext,
  type PluginStorageApi
} from './types'

export const EXTERNAL_PLUGINS_DIR = path.join(os.homedir(), '.feishu-connector', 'plugins')
export const PLUGIN_DATA_DIR = path.join(os.homedir(), '.feishu-connector', 'plugin-data')

export interface HookBaseParams {
  bot: BotConfig
  stats: BotStats
  runtime: BotRuntimeStatus
  sessionKey: string
  chatId: string
  chatType: FeishuChatType
  threadId?: string
  senderOpenId?: string
  messageId: string
  reply: (text: string) => Promise<void>
  sendMarkdownCard: (title: string, markdown: string, footer?: string) => Promise<void>
  sendCard: (card: Record<string, unknown>) => Promise<void>
  patchCard?: (messageId: string, card: Record<string, unknown>) => Promise<void>
  sendMessage: (chatId: string, text: string) => Promise<void>
  addReaction?: (emojiType: string, targetMessageId?: string) => Promise<string | undefined>
  removeReaction?: (reactionId: string, targetMessageId?: string) => Promise<void>
  sendFile?: (filePath: string, fileName?: string) => Promise<void>
  sendImage?: (filePath: string) => Promise<string | undefined>
}

export interface AccessCheckOutcome {
  allowed: boolean
  reason?: string
}

export interface InboundChainOutcome {
  intercepted: boolean
  text: string
  extraContexts: string[]
}

export interface AfterEnrichOutcome {
  intercepted: boolean
  promptText: string
  extraContexts: string[]
}

export interface BeforePromptOutcome {
  aborted: boolean
  prompt: string
}

export interface ResolvedAgentRouteOutcome {
  agentId: string
  model?: string
  workspaceId?: string
  cwd: string
  systemPrompt: string
  safetyMode: SafetyMode
  timeoutSec: number
}

export interface AfterReplyOutcome {
  replyText: string
  suppressed: boolean
}

export interface BeforeBuildCardOutcome {
  title: string
  body: string
  footer?: string
  suggestions: string[]
  extraElements: Record<string, unknown>[]
}

export interface ConfirmHookOutcome {
  agentName: string
  workspaceName?: string
  workspaceId?: string
  cwd: string
  showWorkspace: boolean
  card?: Record<string, unknown>
}

export interface ReplyTargetOutcome {
  replyInThread: boolean
  replyToMessageId?: string
}

export interface CardActionOutcome {
  handled: boolean
  toast?: string
  toastType?: 'info' | 'success' | 'warning' | 'error'
  card?: Record<string, unknown>
}

function resolveHostLocale(): 'zh' | 'en' {
  const sysLocale = Intl.DateTimeFormat().resolvedOptions().locale || 'en'
  return sysLocale.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}

function detectHooks(plugin: BridgePlugin): BridgePluginHookName[] {
  const hooks: BridgePluginHookName[] = []
  if (typeof plugin.onLoad === 'function') hooks.push('onLoad')
  if (typeof plugin.onUnload === 'function') hooks.push('onUnload')
  if (typeof plugin.beforeMessageParse === 'function') hooks.push('beforeMessageParse')
  if (typeof plugin.onAccessCheck === 'function') hooks.push('onAccessCheck')
  if (typeof plugin.resolveReplyTarget === 'function') hooks.push('resolveReplyTarget')
  if (typeof plugin.onMessage === 'function') hooks.push('onMessage')
  if (typeof plugin.onCommand === 'function') hooks.push('onCommand')
  if (typeof plugin.afterEnrich === 'function') hooks.push('afterEnrich')
  if (typeof plugin.beforePrompt === 'function') hooks.push('beforePrompt')
  if (typeof plugin.resolveAgentRoute === 'function') hooks.push('resolveAgentRoute')
  if (typeof plugin.beforeConfirm === 'function') hooks.push('beforeConfirm')
  if (typeof plugin.onAgentStream === 'function') hooks.push('onAgentStream')
  if (typeof plugin.afterReply === 'function') hooks.push('afterReply')
  if (typeof plugin.beforeBuildCard === 'function') hooks.push('beforeBuildCard')
  if (typeof plugin.afterSend === 'function') hooks.push('afterSend')
  if (typeof plugin.onCardAction === 'function') hooks.push('onCardAction')
  if (typeof plugin.onError === 'function') hooks.push('onError')
  if (typeof plugin.onEvent === 'function') hooks.push('onEvent')
  return hooks
}

function validateLoadedPlugin(
  mod: unknown,
  sourcePath: string,
  reservedBuiltinIds: ReadonlySet<string>
): BridgePlugin {
  const candidate = ((mod as { default?: unknown })?.default ?? mod) as Partial<BridgePlugin> | null
  if (!candidate || typeof candidate !== 'object' || !candidate.meta || typeof candidate.meta !== 'object') {
    throw new Error('Plugin module must export default `{ meta, ...hooks }`.')
  }
  const meta = candidate.meta as Partial<BridgePluginMeta>
  if (!meta.id || typeof meta.id !== 'string' || !/^[a-zA-Z0-9._-]{2,64}$/.test(meta.id)) {
    throw new Error('Plugin meta.id must be 2-64 chars of [a-zA-Z0-9._-].')
  }
  if (reservedBuiltinIds.has(meta.id)) {
    throw new Error(`Plugin meta.id "${meta.id}" conflicts with a built-in plugin ID.`)
  }
  if (!meta.name || typeof meta.name !== 'string') {
    throw new Error('Plugin meta.name is required.')
  }
  const normalizedMeta: BridgePluginMeta = {
    id: meta.id,
    name: meta.name,
    nameEn: meta.nameEn,
    version: typeof meta.version === 'string' && meta.version ? meta.version : '1.0.0',
    author: typeof meta.author === 'string' && meta.author ? meta.author : 'Community',
    description: typeof meta.description === 'string' ? meta.description : '',
    descriptionEn: meta.descriptionEn,
    ...(typeof meta.docs === 'string' ? { docs: meta.docs } : {}),
    ...(typeof meta.docsEn === 'string' ? { docsEn: meta.docsEn } : {}),
    ...(meta.i18n && typeof meta.i18n === 'object' ? { i18n: meta.i18n } : {}),
    category: meta.category ?? 'command',
    builtin: false,
    sourcePath,
    defaultEnabled: meta.defaultEnabled ?? true,
    commands: Array.isArray(meta.commands) ? meta.commands.map(String) : undefined,
    hooks: detectHooks(candidate as BridgePlugin),
    configSchema: Array.isArray(meta.configSchema) ? meta.configSchema : []
  }
  return {
    ...(candidate as BridgePlugin),
    meta: normalizedMeta
  }
}

/** Per-plugin serialized FIFO mutex so concurrent storage operations never race. */
const storageChains = new Map<string, Promise<unknown>>()
const storageInstances = new Map<string, PluginStorageApi>()

function withPluginStorageLock<T>(safeId: string, fn: () => Promise<T>): Promise<T> {
  const prev = storageChains.get(safeId) ?? Promise.resolve()
  const next = prev.catch(() => undefined).then(fn)
  storageChains.set(
    safeId,
    next.finally(() => {
      if (storageChains.get(safeId) === next) {
        storageChains.delete(safeId)
      }
    })
  )
  return next
}

export function createPluginStorage(
  pluginId: string,
  dataDir = PLUGIN_DATA_DIR
): PluginStorageApi {
  const safeId = pluginId.replace(/[^a-zA-Z0-9._-]/g, '_')
  const cacheKey = `${path.resolve(dataDir)}::${safeId}`
  const cached = storageInstances.get(cacheKey)
  if (cached) return cached

  const filePath = path.join(dataDir, `${safeId}.json`)

  const readStore = async (): Promise<Record<string, unknown>> => {
    try {
      const raw = await readFile(filePath, 'utf8')
      const parsed = JSON.parse(raw)
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {}
    } catch {
      return {}
    }
  }

  const writeStore = async (data: Record<string, unknown>): Promise<void> => {
    await mkdir(dataDir, { recursive: true })
    const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`
    await writeFile(tmpPath, JSON.stringify(data, null, 2), 'utf8')
    await rename(tmpPath, filePath).catch(async () => {
      await unlink(tmpPath).catch(() => undefined)
      await writeFile(filePath, JSON.stringify(data, null, 2), 'utf8')
    })
  }

  const api: PluginStorageApi = {
    async get<T = unknown>(key: string): Promise<T | undefined> {
      return withPluginStorageLock(cacheKey, async () => {
        const store = await readStore()
        return store[key] as T | undefined
      })
    },
    async set(key: string, value: unknown): Promise<void> {
      return withPluginStorageLock(cacheKey, async () => {
        const store = await readStore()
        store[key] = value
        await writeStore(store)
      })
    },
    async update<T = unknown>(
      key: string,
      updater: (prev: T | undefined) => T | Promise<T>
    ): Promise<T> {
      return withPluginStorageLock(cacheKey, async () => {
        const store = await readStore()
        const nextVal = await updater(store[key] as T | undefined)
        if (nextVal === undefined) {
          delete store[key]
        } else {
          store[key] = nextVal
        }
        await writeStore(store)
        return nextVal
      })
    },
    async delete(key: string): Promise<void> {
      return withPluginStorageLock(cacheKey, async () => {
        const store = await readStore()
        if (key in store) {
          delete store[key]
          await writeStore(store)
        }
      })
    },
    async keys(): Promise<string[]> {
      return withPluginStorageLock(cacheKey, async () => {
        const store = await readStore()
        return Object.keys(store)
      })
    },
    async getAll(): Promise<Record<string, unknown>> {
      return withPluginStorageLock(cacheKey, async () => {
        const store = await readStore()
        return { ...store }
      })
    },
    async clear(): Promise<void> {
      return withPluginStorageLock(cacheKey, async () => {
        await writeStore({})
      })
    }
  }

  storageInstances.set(cacheKey, api)
  return api
}

async function execPluginCommand(
  command: string,
  args: string[],
  opts?: { cwd?: string; timeoutMs?: number }
): Promise<PluginExecResult> {
  const bin = await findBinary(command)
  if (!bin) {
    throw new Error(`Command not found in PATH: ${command}`)
  }
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), Math.min(30_000, Math.max(500, opts?.timeoutMs ?? 8000)))
  try {
    const res = await spawnCli({
      binaryPath: bin,
      args,
      cwd: opts?.cwd,
      signal: ctrl.signal
    })
    return {
      stdout: res.stdout,
      stderr: res.stderr,
      exitCode: res.exitCode
    }
  } finally {
    clearTimeout(timer)
  }
}

export class PluginManager {
  private readonly plugins: BridgePlugin[] = []
  private readonly logs: LogStore

  constructor(logs: LogStore) {
    this.logs = logs
  }

  private getBuiltinIds(): Set<string> {
    const ids = new Set<string>()
    for (const p of this.plugins) {
      if (p.meta.builtin) ids.add(p.meta.id)
    }
    return ids
  }

  private makeLifecycleCtx(pluginId: string): PluginLifecycleContext {
    return {
      locale: resolveHostLocale(),
      pluginId,
      storage: createPluginStorage(pluginId),
      exec: execPluginCommand,
      log: this.makeLog(pluginId)
    }
  }

  private async invokeOnLoad(plugin: BridgePlugin): Promise<void> {
    if (!plugin.onLoad) return
    const ctx = this.makeLifecycleCtx(plugin.meta.id)
    try {
      await plugin.onLoad(ctx)
    } catch (err) {
      ctx.log('warn', `onLoad failed: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  private async invokeOnUnload(plugin: BridgePlugin): Promise<void> {
    if (!plugin.onUnload) return
    const ctx = this.makeLifecycleCtx(plugin.meta.id)
    try {
      await plugin.onUnload(ctx)
    } catch (err) {
      ctx.log('warn', `onUnload failed: ${err instanceof Error ? err.message : String(err)}`)
    }
  }

  register(plugin: BridgePlugin): void {
    const normalized: BridgePlugin = {
      ...plugin,
      meta: {
        ...plugin.meta,
        hooks: plugin.meta.hooks?.length ? plugin.meta.hooks : detectHooks(plugin)
      }
    }
    const idx = this.plugins.findIndex((p) => p.meta.id === normalized.meta.id)
    if (idx >= 0) {
      const existing = this.plugins[idx]!
      if (existing.meta.builtin && !normalized.meta.builtin) {
        throw new Error(`Cannot override built-in plugin "${existing.meta.id}".`)
      }
      this.plugins[idx] = normalized
    } else {
      this.plugins.push(normalized)
    }
  }

  listMeta(): BridgePluginMeta[] {
    return this.plugins.map((p) => p.meta)
  }

  async unloadAll(): Promise<void> {
    for (const plugin of this.plugins) {
      await this.invokeOnUnload(plugin)
    }
  }

  async loadExternalPlugins(
    targetDir = EXTERNAL_PLUGINS_DIR
  ): Promise<{ loaded: number; errors: string[] }> {
    for (let i = this.plugins.length - 1; i >= 0; i--) {
      const p = this.plugins[i]!
      if (!p.meta.builtin) {
        await this.invokeOnUnload(p)
        this.plugins.splice(i, 1)
      }
    }

    const errors: string[] = []
    let loaded = 0
    const builtinIds = this.getBuiltinIds()
    const seenExternalIds = new Map<string, string>()
    await mkdir(targetDir, { recursive: true }).catch(() => undefined)

    let entries: string[] = []
    try {
      entries = await readdir(targetDir)
    } catch {
      return { loaded: 0, errors: [] }
    }

    for (const entry of entries.sort()) {
      if (!entry.endsWith('.mjs') && !entry.endsWith('.js')) continue
      const fullPath = path.join(targetDir, entry)
      try {
        const url = `${pathToFileURL(fullPath).href}?t=${Date.now()}`
        const mod = await import(url)
        const plugin = validateLoadedPlugin(mod, fullPath, builtinIds)
        const prevEntry = seenExternalIds.get(plugin.meta.id)
        if (prevEntry) {
          throw new Error(`Duplicate external plugin id "${plugin.meta.id}" (already defined in ${prevEntry}).`)
        }
        seenExternalIds.set(plugin.meta.id, entry)
        this.register(plugin)
        await this.invokeOnLoad(plugin)
        loaded += 1
        this.logs.info('plugins', `Loaded external plugin "${plugin.meta.id}" from ${entry}`)
      } catch (err) {
        const msg = `${entry}: ${err instanceof Error ? err.message : String(err)}`
        errors.push(msg)
        this.logs.warn('plugins', `Failed to load external plugin ${msg}`)
      }
    }

    return { loaded, errors }
  }

  async importPlugin(
    params: {
      sourcePath?: string
      fileName?: string
      code?: string
    },
    targetDir = EXTERNAL_PLUGINS_DIR
  ): Promise<BridgePluginMeta> {
    await mkdir(targetDir, { recursive: true })
    let destPath: string

    if (params.sourcePath?.trim()) {
      const src = params.sourcePath.trim().replace(/^["']|["']$/g, '')
      const base = path.basename(src)
      const safeName = base.endsWith('.mjs') || base.endsWith('.js') ? base : `${base}.mjs`
      destPath = path.join(targetDir, safeName)
      if (path.resolve(src) !== path.resolve(destPath)) {
        await copyFile(src, destPath)
      }
    } else if (params.code?.trim()) {
      const rawName = (params.fileName?.trim() || `plugin-${Date.now()}.mjs`).replace(/[^a-zA-Z0-9._-]/g, '-')
      const safeName = rawName.endsWith('.mjs') || rawName.endsWith('.js') ? rawName : `${rawName}.mjs`
      destPath = path.join(targetDir, safeName)
      await writeFile(destPath, params.code, 'utf8')
    } else {
      throw new Error('Provide either sourcePath or code to import a plugin.')
    }

    try {
      const url = `${pathToFileURL(destPath).href}?t=${Date.now()}`
      const mod = await import(url)
      const plugin = validateLoadedPlugin(mod, destPath, this.getBuiltinIds())
      const prevIdx = this.plugins.findIndex((p) => p.meta.id === plugin.meta.id)
      if (prevIdx >= 0) {
        const prev = this.plugins[prevIdx]!
        await this.invokeOnUnload(prev)
        if (prev.meta.sourcePath && path.resolve(prev.meta.sourcePath) !== path.resolve(destPath)) {
          await unlink(prev.meta.sourcePath).catch(() => undefined)
        }
      }
      this.register(plugin)
      await this.invokeOnLoad(plugin)
      this.logs.info('plugins', `Imported external plugin "${plugin.meta.id}" -> ${destPath}`)
      return plugin.meta
    } catch (err) {
      await unlink(destPath).catch(() => undefined)
      throw err
    }
  }

  async removePlugin(id: string): Promise<void> {
    const idx = this.plugins.findIndex((p) => p.meta.id === id)
    if (idx < 0) return
    const plugin = this.plugins[idx]!
    if (plugin.meta.builtin) {
      throw new Error('Built-in plugins cannot be uninstalled; disable them instead.')
    }
    await this.invokeOnUnload(plugin)
    this.plugins.splice(idx, 1)
    if (plugin.meta.sourcePath) {
      await unlink(plugin.meta.sourcePath).catch(() => undefined)
    }
    this.logs.info('plugins', `Removed external plugin "${id}"`)
  }

  isEnabledForBot(bot: BotConfig, plugin: BridgePlugin): boolean {
    const setting = bot.plugins?.[plugin.meta.id]
    if (setting !== undefined) return Boolean(setting.enabled)
    return plugin.meta.defaultEnabled
  }

  hasEnabledHook(bot: BotConfig, hook: BridgePluginHookName): boolean {
    return this.plugins.some(
      (plugin) => typeof plugin[hook] === 'function' && this.isEnabledForBot(bot, plugin)
    )
  }

  resolveConfig(bot: BotConfig, plugin: BridgePlugin): Record<string, unknown> {
    const defaults: Record<string, unknown> = {}
    for (const field of plugin.meta.configSchema) {
      if (field.defaultValue !== undefined) {
        defaults[field.key] = field.defaultValue
      }
    }
    const overrides = bot.plugins?.[plugin.meta.id]?.config
    return overrides ? { ...defaults, ...overrides } : defaults
  }

  private makeLog(pluginId: string, botId?: string) {
    return (level: LogLevel, message: string) => {
      const prefix = `[plugin:${pluginId}] ${message}`
      if (level === 'error') this.logs.error('plugins', prefix, botId)
      else if (level === 'warn') this.logs.warn('plugins', prefix, botId)
      else this.logs.info('plugins', prefix, botId)
    }
  }

  private makeBaseCtx(plugin: BridgePlugin, params: HookBaseParams): PluginBaseContext {
    return {
      locale: resolveHostLocale(),
      bot: params.bot,
      stats: params.stats,
      runtime: params.runtime,
      sessionKey: params.sessionKey,
      chatId: params.chatId,
      chatType: params.chatType,
      threadId: params.threadId,
      senderOpenId: params.senderOpenId,
      messageId: params.messageId,
      config: this.resolveConfig(params.bot, plugin),
      reply: params.reply,
      sendMarkdownCard: params.sendMarkdownCard,
      sendCard: params.sendCard,
      patchCard: params.patchCard ?? (async () => undefined),
      sendMessage: params.sendMessage,
      addReaction: params.addReaction ?? (async () => undefined),
      removeReaction: params.removeReaction ?? (async () => undefined),
      sendFile: params.sendFile ?? (async () => undefined),
      sendImage: params.sendImage ?? (async () => undefined),
      storage: createPluginStorage(plugin.meta.id),
      exec: execPluginCommand,
      log: this.makeLog(plugin.meta.id, params.bot.id)
    }
  }

  async runBeforeMessageParseHooks(params: {
    bot: BotConfig
    rawEvent: unknown
    fetchCardContent: BeforeMessageParseContext['fetchCardContent']
  }): Promise<{ handled: boolean }> {
    const locale = resolveHostLocale()
    for (const plugin of this.plugins) {
      if (!plugin.beforeMessageParse || !this.isEnabledForBot(params.bot, plugin)) continue
      const log = this.makeLog(plugin.meta.id, params.bot.id)
      try {
        const res = await plugin.beforeMessageParse({
          locale,
          bot: params.bot,
          rawEvent: params.rawEvent,
          config: this.resolveConfig(params.bot, plugin),
          storage: createPluginStorage(plugin.meta.id),
          fetchCardContent: params.fetchCardContent,
          log
        })
        if (res?.action === 'handled') {
          log('info', 'Handled raw incoming message before host parsing')
          return { handled: true }
        }
      } catch (err) {
        log('warn', `beforeMessageParse failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
    return { handled: false }
  }

  async runAccessCheckHooks(params: {
    bot: BotConfig
    chatId: string
    chatType: FeishuChatType
    threadId?: string
    senderOpenId?: string
    messageId: string
    mentionedBot: boolean
    rawText: string
    messageType: string
    defaultAllowed: boolean
    defaultReason?: string
    isExplicitDeny: boolean
    reply: (text: string) => Promise<void>
  }): Promise<AccessCheckOutcome> {
    const locale = resolveHostLocale()
    let allowed = params.defaultAllowed
    let reason = params.defaultReason

    for (const plugin of this.plugins) {
      if (!plugin.onAccessCheck || !this.isEnabledForBot(params.bot, plugin)) continue
      const log = this.makeLog(plugin.meta.id, params.bot.id)
      try {
        const res = await plugin.onAccessCheck({
          locale,
          bot: params.bot,
          config: this.resolveConfig(params.bot, plugin),
          chatId: params.chatId,
          chatType: params.chatType,
          ...(params.threadId ? { threadId: params.threadId } : {}),
          ...(params.senderOpenId ? { senderOpenId: params.senderOpenId } : {}),
          messageId: params.messageId,
          mentionedBot: params.mentionedBot,
          rawText: params.rawText,
          messageType: params.messageType,
          defaultAllowed: allowed,
          ...(reason ? { defaultReason: reason } : {}),
          isExplicitDeny: params.isExplicitDeny,
          reply: params.reply,
          storage: createPluginStorage(plugin.meta.id),
          log
        })
        if (!res || res.action === 'pass') continue
        if (res.action === 'deny') {
          if (res.reply?.trim()) await params.reply(res.reply)
          reason = res.reason?.trim() || 'plugin_denied'
          log('info', `Denied message (${reason})`)
          return { allowed: false, reason }
        }
        if (res.action === 'allow') {
          if (params.isExplicitDeny) {
            log('warn', 'Ignored onAccessCheck allow because sender/chat is on explicit deny list')
            continue
          }
          allowed = true
          reason = undefined
        }
      } catch (err) {
        log('warn', `onAccessCheck failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }

    return { allowed, ...(reason ? { reason } : {}) }
  }

  async runMessageHooks(
    params: HookBaseParams & { text: string; messageType: string; attachmentCount: number }
  ): Promise<InboundChainOutcome> {
    let currentText = params.text
    const extraContexts: string[] = []

    for (const plugin of this.plugins) {
      if (!plugin.onMessage || !this.isEnabledForBot(params.bot, plugin)) continue
      const base = this.makeBaseCtx(plugin, params)
      try {
        const res = await plugin.onMessage({
          ...base,
          rawText: currentText,
          messageType: params.messageType,
          attachmentCount: params.attachmentCount
        })
        if (!res || res.action === 'pass') continue
        if (res.reply?.trim()) await params.reply(res.reply)
        if (res.card) await params.sendCard(res.card)
        if (res.action === 'handled') {
          base.log('info', 'Intercepted incoming message')
          return { intercepted: true, text: currentText, extraContexts }
        }
        if (res.action === 'continue') {
          if (res.modifiedText !== undefined) currentText = res.modifiedText
          if (res.extraContext?.trim()) extraContexts.push(res.extraContext.trim())
        }
      } catch (err) {
        base.log('warn', `onMessage failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
    return { intercepted: false, text: currentText, extraContexts }
  }

  async runCommandHooks(params: HookBaseParams & { text: string }): Promise<InboundChainOutcome> {
    let currentText = params.text
    const extraContexts: string[] = []
    if (!parseSlashCommand(currentText)) {
      return { intercepted: false, text: currentText, extraContexts }
    }

    for (const plugin of this.plugins) {
      if (!plugin.onCommand || !this.isEnabledForBot(params.bot, plugin)) continue
      const currentParsed = parseSlashCommand(currentText)
      if (!currentParsed) break

      const base = this.makeBaseCtx(plugin, params)
      try {
        const res = await plugin.onCommand({
          ...base,
          command: currentParsed.command,
          args: currentParsed.args,
          rawText: currentText
        })
        if (!res || res.action === 'pass') continue
        if (res.reply?.trim()) await params.reply(res.reply)
        if (res.card) await params.sendCard(res.card)
        if (res.action === 'handled') {
          base.log('info', `Intercepted /${currentParsed.command}`)
          return { intercepted: true, text: currentText, extraContexts }
        }
        if (res.action === 'continue') {
          if (res.modifiedText !== undefined) currentText = res.modifiedText
          if (res.extraContext?.trim()) extraContexts.push(res.extraContext.trim())
          base.log('info', `Processed /${currentParsed.command} (continue)`)
        }
      } catch (err) {
        base.log('warn', `onCommand failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
    return { intercepted: false, text: currentText, extraContexts }
  }

  async runAfterEnrichHooks(
    params: HookBaseParams & {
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
  ): Promise<AfterEnrichOutcome> {
    let promptText = params.promptText
    const extraContexts: string[] = []

    for (const plugin of this.plugins) {
      if (!plugin.afterEnrich || !this.isEnabledForBot(params.bot, plugin)) continue
      const base = this.makeBaseCtx(plugin, params)
      try {
        const res = await plugin.afterEnrich({
          ...base,
          rawText: params.rawText,
          promptText,
          ...(params.voiceTranscript !== undefined ? { voiceTranscript: params.voiceTranscript } : {}),
          downloadedImages: [...params.downloadedImages],
          downloadedFiles: [...params.downloadedFiles],
          docImages: [...params.docImages],
          docCount: params.docCount,
          ...(params.mergedCount !== undefined ? { mergedCount: params.mergedCount } : {}),
          warnings: [...params.warnings]
        })
        if (!res || res.action === 'pass') continue
        if (res.reply?.trim()) await params.reply(res.reply)
        if (res.card) await params.sendCard(res.card)
        if (res.action === 'handled') {
          base.log('info', 'Intercepted message in afterEnrich')
          return { intercepted: true, promptText, extraContexts }
        }
        if (res.action === 'continue') {
          if (res.promptText !== undefined) promptText = res.promptText
          if (res.extraContext?.trim()) extraContexts.push(res.extraContext.trim())
        }
      } catch (err) {
        base.log('warn', `afterEnrich failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }

    return { intercepted: false, promptText, extraContexts }
  }

  async runBeforePromptHooks(
    params: HookBaseParams & {
      prompt: string
      recentChatContext?: string
      quotedMessageContext?: string
    }
  ): Promise<BeforePromptOutcome> {
    let prompt = params.prompt
    for (const plugin of this.plugins) {
      if (!plugin.beforePrompt || !this.isEnabledForBot(params.bot, plugin)) continue
      const base = this.makeBaseCtx(plugin, params)
      try {
        const res = await plugin.beforePrompt({
          ...base,
          prompt,
          ...(params.recentChatContext !== undefined ? { recentChatContext: params.recentChatContext } : {}),
          ...(params.quotedMessageContext !== undefined ? { quotedMessageContext: params.quotedMessageContext } : {})
        })
        if (!res) continue
        if (res.reply?.trim()) await params.reply(res.reply)
        if (res.card) await params.sendCard(res.card)
        if (res.abort) {
          base.log('info', 'Aborted prompt before Agent dispatch')
          return { aborted: true, prompt }
        }
        if (res.prompt !== undefined) prompt = res.prompt
        if (res.extraContext?.trim()) prompt = `${res.extraContext.trim()}\n\n${prompt}`
      } catch (err) {
        base.log('warn', `beforePrompt failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
    return { aborted: false, prompt }
  }

  async runResolveAgentRouteHooks(
    params: HookBaseParams & {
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
  ): Promise<ResolvedAgentRouteOutcome> {
    let agentId = params.agentId
    let model = params.model
    let workspaceId = params.workspaceId
    let cwd = params.cwd
    let systemPrompt = params.systemPrompt
    let safetyMode = params.safetyMode
    let timeoutSec = params.timeoutSec

    for (const plugin of this.plugins) {
      if (!plugin.resolveAgentRoute || !this.isEnabledForBot(params.bot, plugin)) continue
      const base = this.makeBaseCtx(plugin, params)
      try {
        const res = await plugin.resolveAgentRoute({
          ...base,
          prompt: params.prompt,
          agentId,
          ...(model !== undefined ? { model } : {}),
          ...(workspaceId !== undefined ? { workspaceId } : {}),
          cwd,
          systemPrompt,
          safetyMode,
          replyFormat: params.replyFormat,
          timeoutSec
        })
        if (!res) continue
        if (typeof res.agentId === 'string' && res.agentId.trim()) agentId = res.agentId.trim()
        if (typeof res.model === 'string') model = res.model.trim() || undefined
        if (typeof res.workspaceId === 'string') workspaceId = res.workspaceId.trim() || undefined
        if (typeof res.cwd === 'string') cwd = res.cwd
        if (typeof res.systemPrompt === 'string') systemPrompt = res.systemPrompt
        if (typeof res.appendSystemPrompt === 'string' && res.appendSystemPrompt.trim()) {
          systemPrompt = systemPrompt
            ? `${systemPrompt}\n\n${res.appendSystemPrompt.trim()}`
            : res.appendSystemPrompt.trim()
        }
        if (res.safetyMode === 'read-only' || res.safetyMode === 'confirm' || res.safetyMode === 'full') {
          safetyMode = res.safetyMode
        }
        if (typeof res.timeoutSec === 'number' && Number.isFinite(res.timeoutSec) && res.timeoutSec >= 10) {
          timeoutSec = Math.min(3600, Math.round(res.timeoutSec))
        }
      } catch (err) {
        base.log('warn', `resolveAgentRoute failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }

    return {
      agentId,
      ...(model !== undefined ? { model } : {}),
      ...(workspaceId !== undefined ? { workspaceId } : {}),
      cwd,
      systemPrompt,
      safetyMode,
      timeoutSec
    }
  }

  async runBeforeConfirmHooks(
    params: HookBaseParams & {
      agentName: string
      workspaceName?: string
      workspaceId?: string
      cwd: string
      promptPreview: string
      model?: string
      replyInThread: boolean
      isTopLevelGroupMention: boolean
    }
  ): Promise<ConfirmHookOutcome> {
    let agentName = params.agentName
    let workspaceName = params.workspaceName
    let workspaceId = params.workspaceId
    let cwd = params.cwd
    let showWorkspace = true
    let card: Record<string, unknown> | undefined

    for (const plugin of this.plugins) {
      if (!plugin.beforeConfirm || !this.isEnabledForBot(params.bot, plugin)) continue
      const base = this.makeBaseCtx(plugin, params)
      try {
        const res = await plugin.beforeConfirm({
          ...base,
          agentName,
          ...(workspaceName !== undefined ? { workspaceName } : {}),
          ...(workspaceId !== undefined ? { workspaceId } : {}),
          cwd,
          promptPreview: params.promptPreview,
          ...(params.model !== undefined ? { model: params.model } : {}),
          replyInThread: params.replyInThread,
          isTopLevelGroupMention: params.isTopLevelGroupMention
        })
        if (!res) continue
        if (res.agentName !== undefined) agentName = res.agentName
        if (res.workspaceName !== undefined) workspaceName = res.workspaceName
        if (res.cwd !== undefined) cwd = res.cwd
        if (typeof res.showWorkspace === 'boolean') showWorkspace = res.showWorkspace
        if (res.card) card = res.card
      } catch (err) {
        base.log('warn', `beforeConfirm failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }

    return {
      agentName,
      ...(workspaceName !== undefined ? { workspaceName } : {}),
      ...(workspaceId !== undefined ? { workspaceId } : {}),
      cwd,
      showWorkspace,
      ...(card ? { card } : {})
    }
  }

  async runReplyTargetHooks(
    params: HookBaseParams & {
      sourceChatType: FeishuChatType
      effectiveChatType: FeishuChatType
      isTopLevelGroupMention: boolean
      replyInThread: boolean
      replyToMessageId?: string
    }
  ): Promise<ReplyTargetOutcome> {
    let replyInThread = params.replyInThread
    let replyToMessageId = params.replyToMessageId

    for (const plugin of this.plugins) {
      if (!plugin.resolveReplyTarget || !this.isEnabledForBot(params.bot, plugin)) continue
      const base = this.makeBaseCtx(plugin, params)
      try {
        const res = await plugin.resolveReplyTarget({
          ...base,
          sourceChatType: params.sourceChatType,
          effectiveChatType: params.effectiveChatType,
          isTopLevelGroupMention: params.isTopLevelGroupMention,
          replyInThread,
          ...(replyToMessageId !== undefined ? { replyToMessageId } : {})
        })
        if (!res) continue
        if (typeof res.replyInThread === 'boolean') replyInThread = res.replyInThread
        if (res.replyToMessageId !== undefined) replyToMessageId = res.replyToMessageId
      } catch (err) {
        base.log('warn', `resolveReplyTarget failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }

    return {
      replyInThread,
      ...(replyToMessageId !== undefined ? { replyToMessageId } : {})
    }
  }

  async runAgentStreamHooks(
    params: HookBaseParams & {
      prompt: string
      textPreview: string
      steps: AgentProcessStep[]
      processNotes: string[]
      elapsedMs: number
    }
  ): Promise<void> {
    for (const plugin of this.plugins) {
      if (!plugin.onAgentStream || !this.isEnabledForBot(params.bot, plugin)) continue
      const base = this.makeBaseCtx(plugin, params)
      try {
        await plugin.onAgentStream({
          ...base,
          prompt: params.prompt,
          textPreview: params.textPreview,
          steps: params.steps,
          processNotes: params.processNotes,
          elapsedMs: params.elapsedMs
        })
      } catch (err) {
        base.log('warn', `onAgentStream failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
  }

  async runAfterReplyHooks(
    params: HookBaseParams & { prompt: string; replyText: string; ok: boolean; durationMs: number }
  ): Promise<AfterReplyOutcome> {
    let replyText = params.replyText
    let suppressed = false

    for (const plugin of this.plugins) {
      if (!plugin.afterReply || !this.isEnabledForBot(params.bot, plugin)) continue
      const base = this.makeBaseCtx(plugin, params)
      try {
        const res = await plugin.afterReply({
          ...base,
          prompt: params.prompt,
          replyText,
          ok: params.ok,
          durationMs: params.durationMs
        })
        if (!res) continue
        if (res.replyText !== undefined) replyText = res.replyText
        if (res.extraReply?.trim()) await params.reply(res.extraReply)
        if (res.extraCard) await params.sendCard(res.extraCard)
        if (res.suppress) suppressed = true
      } catch (err) {
        base.log('warn', `afterReply failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
    return { replyText, suppressed }
  }

  async runBeforeBuildCardHooks(
    params: HookBaseParams & {
      prompt: string
      title: string
      body: string
      status: 'done' | 'error' | 'cancelled'
      footer?: string
      suggestions: string[]
    }
  ): Promise<BeforeBuildCardOutcome> {
    let title = params.title
    let body = params.body
    let footer = params.footer
    let suggestions = [...params.suggestions]
    let extraElements: Record<string, unknown>[] = []

    for (const plugin of this.plugins) {
      if (!plugin.beforeBuildCard || !this.isEnabledForBot(params.bot, plugin)) continue
      const base = this.makeBaseCtx(plugin, params)
      try {
        const res = await plugin.beforeBuildCard({
          ...base,
          prompt: params.prompt,
          title,
          body,
          status: params.status,
          ...(footer !== undefined ? { footer } : {}),
          suggestions: [...suggestions],
          extraElements: [...extraElements]
        })
        if (!res) continue
        if (typeof res.title === 'string') title = res.title
        if (typeof res.body === 'string') body = res.body
        if (res.footer === null) footer = undefined
        else if (typeof res.footer === 'string') footer = res.footer
        if (Array.isArray(res.suggestions)) {
          suggestions = res.suggestions.filter((s): s is string => typeof s === 'string' && s.trim() !== '')
        }
        if (Array.isArray(res.extraElements)) {
          extraElements = res.extraElements.filter(
            (el): el is Record<string, unknown> => Boolean(el) && typeof el === 'object' && !Array.isArray(el)
          )
        }
      } catch (err) {
        base.log('warn', `beforeBuildCard failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }

    return {
      title,
      body,
      ...(footer !== undefined ? { footer } : {}),
      suggestions,
      extraElements
    }
  }

  async runAfterSendHooks(
    params: HookBaseParams & {
      prompt: string
      replyText: string
      ok: boolean
      durationMs: number
      sentMessageId?: string
    }
  ): Promise<void> {
    for (const plugin of this.plugins) {
      if (!plugin.afterSend || !this.isEnabledForBot(params.bot, plugin)) continue
      const base = this.makeBaseCtx(plugin, params)
      try {
        await plugin.afterSend({
          ...base,
          prompt: params.prompt,
          replyText: params.replyText,
          ok: params.ok,
          durationMs: params.durationMs,
          sentMessageId: params.sentMessageId
        })
      } catch (err) {
        base.log('warn', `afterSend failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
  }

  async runErrorHooks(
    params: HookBaseParams & { prompt: string; error: string; durationMs: number }
  ): Promise<void> {
    for (const plugin of this.plugins) {
      if (!plugin.onError || !this.isEnabledForBot(params.bot, plugin)) continue
      const base = this.makeBaseCtx(plugin, params)
      try {
        await plugin.onError({
          ...base,
          prompt: params.prompt,
          error: params.error,
          durationMs: params.durationMs
        })
      } catch (err) {
        base.log('warn', `onError failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
  }

  async runCardActionHooks(params: {
    bot: BotConfig
    action: string
    actionValue: Record<string, unknown>
    selectedOption?: string
    formValue?: Record<string, unknown>
    actionTag?: string
    actionName?: string
    operatorOpenId?: string
    openMessageId?: string
    openChatId?: string
    sendMessage: (chatId: string, text: string) => Promise<void>
    sendCard: (chatId: string, card: Record<string, unknown>) => Promise<void>
    sendMarkdownCard: (chatId: string, title: string, markdown: string, footer?: string) => Promise<void>
    patchCard: (messageId: string, card: Record<string, unknown>) => Promise<void>
    dispatchPrompt: CardActionHookContext['dispatchPrompt']
  }): Promise<CardActionOutcome> {
    const locale = resolveHostLocale()
    for (const plugin of this.plugins) {
      if (!plugin.onCardAction || !this.isEnabledForBot(params.bot, plugin)) continue
      const log = this.makeLog(plugin.meta.id, params.bot.id)
      try {
        const res = await plugin.onCardAction({
          locale,
          bot: params.bot,
          config: this.resolveConfig(params.bot, plugin),
          action: params.action,
          actionValue: params.actionValue,
          ...(params.selectedOption !== undefined ? { selectedOption: params.selectedOption } : {}),
          ...(params.formValue !== undefined ? { formValue: params.formValue } : {}),
          ...(params.actionTag !== undefined ? { actionTag: params.actionTag } : {}),
          ...(params.actionName !== undefined ? { actionName: params.actionName } : {}),
          ...(params.operatorOpenId !== undefined ? { operatorOpenId: params.operatorOpenId } : {}),
          ...(params.openMessageId !== undefined ? { openMessageId: params.openMessageId } : {}),
          ...(params.openChatId !== undefined ? { openChatId: params.openChatId } : {}),
          storage: createPluginStorage(plugin.meta.id),
          exec: execPluginCommand,
          sendMessage: params.sendMessage,
          sendCard: params.sendCard,
          sendMarkdownCard: params.sendMarkdownCard,
          patchCard: params.patchCard,
          dispatchPrompt: params.dispatchPrompt,
          log
        })
        if (res?.handled) {
          return {
            handled: true,
            ...(res.toast !== undefined ? { toast: res.toast } : {}),
            ...(res.toastType !== undefined ? { toastType: res.toastType } : {}),
            ...(res.card !== undefined ? { card: res.card } : {})
          }
        }
      } catch (err) {
        log('warn', `onCardAction failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
    return { handled: false }
  }

  async runEventHooks(params: {
    bot: BotConfig
    event: BridgeEventName
    payload: Record<string, unknown>
    sendMessage?: (chatId: string, text: string) => Promise<void>
    sendCard?: (chatId: string, card: Record<string, unknown>) => Promise<void>
    sendMarkdownCard?: (chatId: string, title: string, markdown: string, footer?: string) => Promise<void>
  }): Promise<void> {
    const locale = resolveHostLocale()
    for (const plugin of this.plugins) {
      if (!plugin.onEvent || !this.isEnabledForBot(params.bot, plugin)) continue
      const log = this.makeLog(plugin.meta.id, params.bot.id)
      try {
        await plugin.onEvent({
          locale,
          bot: params.bot,
          event: params.event,
          payload: params.payload,
          config: this.resolveConfig(params.bot, plugin),
          storage: createPluginStorage(plugin.meta.id),
          exec: execPluginCommand,
          ...(params.sendMessage ? { sendMessage: params.sendMessage } : {}),
          ...(params.sendCard ? { sendCard: params.sendCard } : {}),
          ...(params.sendMarkdownCard ? { sendMarkdownCard: params.sendMarkdownCard } : {}),
          log
        })
      } catch (err) {
        log('warn', `onEvent(${params.event}) failed: ${err instanceof Error ? err.message : String(err)}`)
      }
    }
  }
}
