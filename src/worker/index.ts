import * as Lark from '@larksuiteoapi/node-sdk'
import os from 'node:os'
import path from 'node:path'
import type { OrcaWorkerApi } from 'orca/worker'
import '../shared/protocol'
import type {
  BotConfig,
  BotView,
  BridgeSnapshot,
  HostCapabilitiesReport,
  OrcaAgentStatusChangedEvent
} from '../shared/types'
import {
  validateBotCreateInput,
  validateBotUpdateInput,
  validateIdInput,
  validateListBotChatsInput,
  validateTestConnectionInput,
  validateToggleInput
} from '../shared/validation'
import { AgentRegistry } from './agents/adapters'
import { listOrcaAgentModels } from './agents/orcaSessionRunner'
import { getCachedBotIdentity } from './feishu/avatarCache'
import { FeishuBotManager } from './feishu/botManager'
import { getGroupName, listBotChats, type ChatListClient } from './feishu/chatDirectory'
import { QrOnboardingManager } from './feishu/qrOnboarding'
import { resolveLarkDomain, testFeishuConnection } from './feishu/testConnection'
import { MessagePipeline } from './pipeline'
import { sendTextReply } from './feishu/cardBuilder'
import {
  clearTrustedSourceVerifiedSenders,
  createPluginManager,
  listTrustedSourceVerifiedSenders
} from './plugins'
import { SessionStore } from './session/sessionStore'
import { BotStore } from './store/botStore'
import {
  probeHostCapabilities,
  readWorkspaceDefaults,
  updateStatusBar
} from './store/hostCall'
import { LogStore } from './store/logStore'
import { FeishuRunJournal } from './store/runJournal'
import { exportSanitizedBackup, parseBackupJson, planBackupImport } from './store/backup'
import { checkPluginUpdate, readInstalledVersion } from './pluginUpdate'
import { readConnectorSurfaces } from './surfaces'
import { installSystemCaTrust } from './systemCa'

let activeTeardown: (() => Promise<void>) | null = null

/** Strips `undefined` keys so Orca's strict JSON IPC validator always accepts payloads. */
function jsonClean<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export default async function activate(orca: OrcaWorkerApi): Promise<void> {
  const logs = new LogStore(orca)
  const caResult = installSystemCaTrust()
  if (caResult.installed) {
    logs.info('system', `System CA trust merged (default=${caResult.default}, system=${caResult.system}, total=${caResult.total})`)
  }
  const botStore = new BotStore(orca, logs)
  const sessionStore = new SessionStore(orca)
  const agentRegistry = new AgentRegistry()
  const pluginManager = createPluginManager(logs)
  const qrOnboarding = new QrOnboardingManager(logs, (evt) => {
    try {
      orca.panels.post('bridge.qrAuthUpdate', jsonClean(evt))
    } catch {
      // No open panel
    }
  })
  let capabilities: HostCapabilitiesReport = await probeHostCapabilities(orca)

  await Promise.all([
    botStore.load(),
    sessionStore.load(),
    agentRegistry.detectAll(),
    pluginManager.loadExternalPlugins()
  ])

  const pipeline = new MessagePipeline({
    orca,
    botStore,
    sessions: sessionStore,
    agents: agentRegistry,
    logs,
    plugins: pluginManager,
    dataDir: path.join(os.homedir(), '.feishu-connector'),
    runJournal: new FeishuRunJournal(path.join(os.homedir(), '.feishu-connector', 'open-runs.json'))
  })

  const syncStatusBar = async (): Promise<void> => {
    const all = botStore.listConfigs()
    let online = 0
    let errored = 0
    let reconnecting = false
    for (const cfg of all) {
      const st = botManager.getRuntime(cfg.id).state
      if (st === 'connected') online += 1
      if (st === 'error') errored += 1
      if (st === 'reconnecting') reconnecting = true
    }
    const tone = errored > 0 ? 'danger' : reconnecting ? 'warning' : online > 0 ? 'success' : 'neutral'
    const text =
      all.length === 0
        ? 'Feishu: idle'
        : errored > 0
          ? `Feishu: ${online}/${all.length} (${errored} err)`
          : `Feishu: ${online} online`
    await updateStatusBar(orca, {
      text,
      tone,
      tooltip: `Feishu Connector — ${online} connected, ${all.length} total`
    })
  }

  const botManager = new FeishuBotManager(orca, botStore, logs, pluginManager, {
    onMessage: (bot, client, msg) => pipeline.handleIncomingMessage(bot, client, msg),
    onMessageRecalled: (botId, messageId) => {
      pipeline.handleMessageRecalled(botId, messageId)
    },
    onCardAction: (bot, client, payload) => pipeline.handleCardAction(bot, client, payload),
    onRuntimeChange: (botId, runtime) => {
      try {
        orca.panels.post(
          'bridge.botRuntime',
          jsonClean({
            id: botId,
            runtime,
            stats: botStore.getStats(botId)
          })
        )
      } catch {
        // Ignore if no panel open
      }
      void syncStatusBar()
    }
  })

  pipeline.attachBotManager(botManager)

  let agentStatusSub: { dispose(): void } | undefined
  try {
    agentStatusSub = orca.events?.on?.(
      'agent.status.changed',
      (event: OrcaAgentStatusChangedEvent) => {
        const handler = (
          pipeline as {
            handleOrcaAgentStatusChanged?: (
              evt: OrcaAgentStatusChangedEvent
            ) => Promise<void> | void
          }
        ).handleOrcaAgentStatusChanged
        if (typeof handler === 'function') {
          void Promise.resolve(handler.call(pipeline, event)).catch((err) => {
            logs.warn('worker', `Failed to handle agent.status.changed: ${String(err)}`)
          })
        }
      }
    )
  } catch (err) {
    logs.warn('worker', `Failed to subscribe to agent.status.changed: ${String(err)}`)
  }

  const toBotView = (id: string): BotView => {
    const config = botStore.getConfig(id)
    if (!config) {
      throw Object.assign(new Error(`Bot not found: ${id}`), { code: 'invalid_params' })
    }
    return {
      config,
      secrets: botStore.getSecretMask(id),
      runtime: botManager.getRuntime(id),
      stats: botStore.getStats(id)
    }
  }

  orca.panels.handle('connector.getSurfaces', async () => jsonClean(await readConnectorSurfaces()))

  orca.panels.handle('bridge.getState', async (): Promise<BridgeSnapshot> => {
    capabilities = await probeHostCapabilities(orca)
    const { environments, defaultWorkspaceId, defaultCwd, workspaces } = await readWorkspaceDefaults(orca)
    return jsonClean({
      bots: botStore.listConfigs().map((c) => toBotView(c.id)),
      agents: agentRegistry.listCached(),
      plugins: pluginManager.listMeta(),
      capabilities,
      environments,
      defaultWorkspaceId,
      defaultCwd,
      workspaces,
      recentTasks: pipeline.listRecentTasks(),
      sessions: sessionStore.listAll(),
      logs: logs.list()
    })
  })

  orca.panels.handle('bots.create', async (raw) => {
    const input = validateBotCreateInput(raw)
    const cached = getCachedBotIdentity(input.appId)
    if (!input.avatarDataUri && cached?.avatarDataUri) {
      input.avatarDataUri = cached.avatarDataUri
    }
    if (!input.botOpenId && cached?.botOpenId) {
      input.botOpenId = cached.botOpenId
    }
    const created = await botStore.create(input)
    logs.info('bots', `Created bot "${created.name}" (${created.domain})`, created.id)
    if (created.enabled) {
      void botManager.startBot(created.id)
    }
    const bot = jsonClean(toBotView(created.id))
    orca.panels.post('bridge.botUpdated', { bot })
    await syncStatusBar()
    return { bot }
  })

  orca.panels.handle('bots.update', async (raw) => {
    const input = validateBotUpdateInput(raw)
    const before = botStore.getConfig(input.id)
    const updated = await botStore.update(input)
    const credsChanged =
      before &&
      (before.appId !== updated.appId ||
        before.domain !== updated.domain ||
        Boolean(input.appSecret) ||
        input.verificationToken !== undefined ||
        input.encryptKey !== undefined)
    if (updated.enabled && (credsChanged || !before?.enabled)) {
      void botManager.startBot(updated.id)
    } else if (!updated.enabled) {
      botManager.stopBot(updated.id)
    }
    if (
      before &&
      (before.appId !== updated.appId || before.domain !== updated.domain)
    ) {
      // Verified sender hints belong to one bot identity; never carry them to
      // a different app/tenant.
      clearTrustedSourceVerifiedSenders(updated.id)
    }
    if (
      before &&
      (before.environment !== updated.environment ||
        before.workspaceId !== updated.workspaceId ||
        before.agentId !== updated.agentId)
    ) {
      await sessionStore.clearAllOrcaBindingsForBot(updated.id)
      orca.panels.post('bridge.sessionsUpdated', {
        botId: updated.id,
        sessions: jsonClean(sessionStore.listByBot(updated.id))
      })
    }
    if (
      before &&
      (before.systemPrompt !== updated.systemPrompt || before.contextDir !== updated.contextDir)
    ) {
      await sessionStore.resetContextSyncForBot(updated.id)
      orca.panels.post('bridge.sessionsUpdated', {
        botId: updated.id,
        sessions: jsonClean(sessionStore.listByBot(updated.id))
      })
    }
    logs.info('bots', `Updated bot "${updated.name}"`, updated.id)
    const bot = jsonClean(toBotView(updated.id))
    orca.panels.post('bridge.botUpdated', { bot })
    await syncStatusBar()
    return { bot }
  })

  orca.panels.handle('bots.delete', async (raw) => {
    const { id } = validateIdInput(raw)
    const existing = botStore.getConfig(id)
    botManager.stopBot(id)
    clearTrustedSourceVerifiedSenders(id)
    await sessionStore.clear(id)
    pipeline.clearHistory(id)
    await botStore.delete(id)
    logs.info('bots', `Deleted bot "${existing?.name ?? id}"`)
    orca.panels.post('bridge.botDeleted', { id })
    await syncStatusBar()
    return { ok: true as const }
  })

  orca.panels.handle('bots.toggle', async (raw) => {
    const { id, enabled } = validateToggleInput(raw)
    await botStore.update({ id, enabled })
    if (enabled) {
      void botManager.startBot(id)
    } else {
      botManager.stopBot(id)
    }
    logs.info('bots', `Bot ${enabled ? 'enabled' : 'disabled'}`, id)
    const bot = jsonClean(toBotView(id))
    orca.panels.post('bridge.botUpdated', { bot })
    await syncStatusBar()
    return { bot }
  })

  orca.panels.handle('bots.reconnect', async (raw) => {
    const { id } = validateIdInput(raw)
    const cfg = botStore.getConfig(id)
    if (!cfg) {
      throw Object.assign(new Error(`Bot not found: ${id}`), { code: 'invalid_params' })
    }
    if (!cfg.enabled) {
      await botStore.update({ id, enabled: true })
    }
    void botManager.startBot(id)
    const bot = jsonClean(toBotView(id))
    orca.panels.post('bridge.botUpdated', { bot })
    return { bot }
  })

  orca.panels.handle('bots.testConnection', async (raw) => {
    const input = validateTestConnectionInput(raw)
    let appSecret = input.appSecret
    if (!appSecret && input.botId) {
      const saved = await botStore.getSecrets(input.botId)
      appSecret = saved?.appSecret
    }
    if (!appSecret) {
      throw Object.assign(new Error('App Secret is missing.'), { code: 'invalid_params' })
    }
    logs.registerSecret(appSecret)
    logs.info('feishu', `Testing connection for App ID ${input.appId} (${input.domain})`, input.botId)
    const res = jsonClean(
      await testFeishuConnection({
        domain: input.domain,
        appId: input.appId,
        appSecret
      })
    )
    if (res.ok) {
      logs.info('feishu', `Connection verified: ${res.botName}`, input.botId)
      if (input.botId && botStore.getConfig(input.botId) && (res.avatarDataUri || res.botOpenId)) {
        await botStore.update({
          id: input.botId,
          ...(res.avatarDataUri ? { avatarDataUri: res.avatarDataUri } : {}),
          ...(res.botOpenId ? { botOpenId: res.botOpenId } : {})
        })
        const updatedBot = jsonClean(toBotView(input.botId))
        orca.panels.post('bridge.botUpdated', { bot: updatedBot })
      }
    } else {
      logs.warn('feishu', `Connection failed: ${res.error ?? 'unknown'}`, input.botId)
    }
    return res
  })

  async function chatClient(bot: BotConfig) {
    const active = botManager.getClient(bot.id)
    if (active) return active
    const secrets = await botStore.getSecrets(bot.id)
    if (!secrets?.appSecret) return null
    return new Lark.Client({
      appId: bot.appId,
      appSecret: secrets.appSecret,
      domain: resolveLarkDomain(bot.domain),
      loggerLevel: Lark.LoggerLevel.error
    })
  }

  orca.panels.handle('bots.listChats', async (raw) => {
    const input = validateListBotChatsInput(raw)
    const cfg = botStore.getConfig(input.botId)
    if (!cfg) {
      throw Object.assign(new Error(`Bot not found: ${input.botId}`), { code: 'invalid_params' })
    }
    const verifiedSenders = listTrustedSourceVerifiedSenders(input.botId)
    try {
      const client = await chatClient(cfg)
      if (!client) {
        logs.warn('chats', 'Group list unavailable: identity_unavailable', input.botId)
        return jsonClean({ status: 'identity_unavailable' as const, verifiedSenders })
      }
      const result = await listBotChats(client as unknown as ChatListClient, {
        query: input.query,
        page: input.page,
        pageSize: input.pageSize
      })
      if (result.status === 'ok') {
        logs.info(
          'chats',
          `Listed ${result.page?.total ?? 0} verifiable group(s)`,
          input.botId
        )
      } else {
        // Only enums/codes; never names, chat ids, tokens or raw API text.
        logs.warn(
          'chats',
          `Group list unavailable: ${result.status}${result.errorCode ? ` code=${result.errorCode}` : ''}`,
          input.botId
        )
      }
      return jsonClean({ ...result, verifiedSenders })
    } catch (err) {
      logs.warn(
        'chats',
        `Group list failed: ${err instanceof Error ? err.name : 'unknown_error'}`,
        input.botId
      )
      return jsonClean({ status: 'error' as const, verifiedSenders })
    }
  })

  orca.panels.handle('bots.startQrAuth', async (raw) => {
    const payload = (raw ?? {}) as { domain?: unknown; botName?: unknown }
    const domain = payload.domain === 'lark' ? 'lark' : 'feishu'
    const botName = typeof payload.botName === 'string' ? payload.botName.trim() : undefined
    logs.info('feishu', `Starting Feishu QR/browser bot authorization (${domain})`)
    const res = await qrOnboarding.start({ domain, botName })
    return jsonClean(res)
  })

  orca.panels.handle('bots.cancelQrAuth', async (raw) => {
    const payload = (raw ?? {}) as { sessionId?: unknown }
    if (typeof payload.sessionId === 'string' && payload.sessionId) {
      qrOnboarding.cancel(payload.sessionId)
    }
    return { ok: true as const }
  })

  orca.panels.handle('agents.refresh', async () => {
    const agents = jsonClean(await agentRegistry.detectAll())
    logs.info(
      'agents',
      `Detected ${agents.filter((a) => a.available).length}/${agents.length} local coding agents`
    )
    orca.panels.post('bridge.agentsUpdated', { agents })
    return { agents }
  })

  const modelCache = new Map<
    string,
    { fetchedAt: number; models: import('../shared/types').AgentModelOption[] }
  >()
  const MODEL_CACHE_TTL_MS = 30 * 1000
  orca.panels.handle('agents.models', async (raw) => {
    const input = (raw && typeof raw === 'object' ? raw : {}) as {
      agentId?: unknown
      environment?: unknown
      force?: unknown
    }
    const environment =
      typeof input.environment === 'string' && input.environment.trim()
        ? input.environment.trim()
        : 'local'
    const force = input.force === true
    let agentId = typeof input.agentId === 'string' ? input.agentId.trim() : ''
    if (!agentId) agentId = agentRegistry.getDefaultAvailableId()
    if (!agentId) return { agentId: '', enabled: false, models: [] }

    const key = `${environment}::${agentId}`
    const cached = modelCache.get(key)
    if (!force && cached && Date.now() - cached.fetchedAt < MODEL_CACHE_TTL_MS) {
      return { agentId, enabled: true, models: jsonClean(cached.models) }
    }
    const rawModels = await listOrcaAgentModels(agentId, { environment })
    if (!rawModels) {
      modelCache.delete(key)
      return { agentId, enabled: false, models: [] }
    }
    const models = rawModels.map((model) => ({
      id: model.id.trim(),
      label: (model.label || model.name || model.id).trim(),
      ...((model.isDefault ?? model.default) ? { isDefault: true } : {})
    }))
    modelCache.set(key, { fetchedAt: Date.now(), models })
    return { agentId, enabled: true, models: jsonClean(models) }
  })

  function panelSession(raw: unknown) {
    const p = raw as { botId?: string; sessionKey?: string } | undefined
    const bot = p?.botId && botStore.getConfig(p.botId)
    const session = bot && p?.sessionKey && sessionStore.get(bot.id, p.sessionKey)
    if (!bot || !session) throw new Error('Feishu chat not found.')
    return { bot, session }
  }
  function panelGroup(raw: unknown) {
    const target = panelSession(raw)
    if (target.session.chatType !== 'group' || !target.session.chatId) {
      throw new Error('Select a group chat.')
    }
    return target
  }
  orca.panels.handle('sessions.groupName', async raw => {
    const { bot, session } = panelSession(raw)
    if ((session.chatType !== 'group' && session.chatType !== 'topic') || !session.chatId) {
      throw new Error('Select a group chat.')
    }
    const client = await chatClient(bot)
    return { name: client ? await getGroupName(client, session.chatId) : null }
  })
  orca.panels.handle('sessions.sendGroupText', async raw => {
    const { bot, session } = panelSession(raw)
    if (!session.chatId) throw new Error('Chat ID unavailable for this session.')
    const { text, uuid } = raw as { text?: unknown; uuid?: unknown }
    if (typeof text !== 'string' || !text.trim()) throw new Error('Enter a message.')
    if (typeof uuid !== 'string' || !/^[a-zA-Z0-9-]{1,50}$/.test(uuid)) throw new Error('Invalid message ID.')
    if (!bot.enabled) throw new Error('Enable this bot before sending.')
    const client = await chatClient(bot)
    if (!client) throw new Error('Bot credentials unavailable.')
    const messageId = await sendTextReply(client, { chatId: session.chatId, text, uuid })
    if (!messageId) throw new Error('Feishu did not confirm delivery.')
    return { messageId }
  })
  orca.panels.handle('sessions.options', async raw => {
    const { bot, session } = panelSession(raw)
    return pipeline.sessionOptions(bot, session.sessionKey)
  })
  orca.panels.handle('sessions.select', async raw => {
    const { bot, session } = panelSession(raw)
    const { id } = raw as { id?: unknown }
    if (id !== null && typeof id !== 'string') throw new Error('Invalid session id.')
    await pipeline.selectSession(
      bot,
      session.sessionKey,
      session.chatId,
      session.chatType,
      id,
      session.threadId
    )
    return { ok: true as const }
  })
  orca.panels.handle('sessions.clear', async (raw) => {
    const payload = raw as { botId?: string; sessionKey?: string } | undefined
    if (!payload?.botId) {
      throw Object.assign(new Error('botId is required'), { code: 'invalid_params' })
    }
    if (pipeline.isChatBusy(payload.botId, payload.sessionKey)) throw new Error('Finish or cancel pending tasks before clearing sessions.')
    await sessionStore.clear(payload.botId, payload.sessionKey)
    const remaining = jsonClean(sessionStore.listByBot(payload.botId))
    orca.panels.post('bridge.sessionsUpdated', { botId: payload.botId, sessions: remaining })
    logs.info('sessions', `Cleared session history${payload.sessionKey ? ` (${payload.sessionKey})` : ''}`, payload.botId)
    return { ok: true as const }
  })

  orca.panels.handle('history.clear', async (raw) => {
    const botId =
      raw && typeof raw === 'object' && typeof (raw as { botId?: unknown }).botId === 'string'
        ? (raw as { botId: string }).botId
        : undefined
    pipeline.clearHistory(botId)
    return { ok: true as const }
  })

  orca.panels.handle('logs.clear', async (raw) => {
    const botId =
      raw && typeof raw === 'object' && typeof (raw as { botId?: unknown }).botId === 'string'
        ? (raw as { botId: string }).botId
        : undefined
    logs.clear(botId)
    return { ok: true as const }
  })

  orca.panels.handle('plugins.import', async (raw) => {
    const input = (raw ?? {}) as { sourcePath?: string; fileName?: string; code?: string }
    const plugin = await pluginManager.importPlugin(input)
    const plugins = jsonClean(pluginManager.listMeta())
    try {
      orca.panels.post('bridge.pluginsUpdated', { plugins })
    } catch {
      // No open panel
    }
    return { plugin: jsonClean(plugin), plugins }
  })

  orca.panels.handle('plugins.reload', async () => {
    const { errors } = await pluginManager.loadExternalPlugins()
    const plugins = jsonClean(pluginManager.listMeta())
    try {
      orca.panels.post('bridge.pluginsUpdated', { plugins })
    } catch {
      // No open panel
    }
    return { plugins, errors }
  })

  orca.panels.handle('plugins.remove', async (raw) => {
    const { id } = validateIdInput(raw)
    await pluginManager.removePlugin(id)
    const plugins = jsonClean(pluginManager.listMeta())
    try {
      orca.panels.post('bridge.pluginsUpdated', { plugins })
    } catch {
      // No open panel
    }
    return { plugins }
  })

  orca.panels.handle('bridge.checkUpdate', async () => {
    const pluginRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
    const currentVersion = await readInstalledVersion(pluginRoot)
    const info = await checkPluginUpdate({ currentVersion })
    return jsonClean(info)
  })

  orca.panels.handle('backup.export', async () => {
    const configs = botStore.listConfigs()
    const payload = exportSanitizedBackup(configs)
    return { json: JSON.stringify(payload, null, 2), botCount: payload.bots.length }
  })

  orca.panels.handle('backup.import', async (raw) => {
    const p = raw as { json?: unknown; dryRun?: unknown } | undefined
    if (typeof p?.json !== 'string') {
      return { ok: false, error: 'Backup JSON must be a string.' }
    }
    const parsed = parseBackupJson(p.json)
    if (!parsed.ok) return { ok: false, error: parsed.error }
    const plan = planBackupImport(botStore.listConfigs(), parsed.payload)
    if (p.dryRun) {
      return { ok: true, dryRun: true, added: plan.added, updated: plan.updated }
    }
    for (const upd of plan.updates) {
      await botStore.update(upd)
    }
    for (const crt of plan.creates) {
      await botStore.create(crt)
    }
    logs.info('backup', `Imported backup: +${plan.added.length} added, ~${plan.updated.length} updated`)
    return { ok: true, dryRun: false, added: plan.added, updated: plan.updated }
  })

  orca.commands.register('feishu.status', () => {
    const all = botStore.listConfigs()
    const online = all.filter((b) => botManager.getRuntime(b.id).state === 'connected').length
    const availAgents = agentRegistry
      .listCached()
      .filter((a) => a.available)
      .map((a) => a.id)
      .join(', ')
    return `Feishu Connector: ${online}/${all.length} bot(s) connected. Agents: ${availAgents || 'none'}.`
  })

  orca.commands.register('feishu.reconnectAll', async () => {
    await botManager.syncAllEnabled()
    return 'Feishu Connector: reconnecting all enabled bots.'
  })

  const avail = agentRegistry.listCached().filter((a) => a.available).map((a) => a.id)
  logs.info(
    'worker',
    `Activated (Host API ${orca.api.major}.${orca.api.minor}, agents: ${avail.join(', ') || 'none'})`
  )
  await botManager.syncAllEnabled()
  await syncStatusBar()
  void pipeline.resumeOpenRuns().catch((err) => {
    logs.warn('pipeline', `Failed to resume open runs: ${String(err)}`)
  })

  activeTeardown = async () => {
    logs.info('worker', 'Worker shutting down, closing Feishu sockets...')
    try {
      agentStatusSub?.dispose()
    } catch {
      // Ignore
    }
    qrOnboarding.cancelAll()
    botManager.stopAll()
    await pluginManager.unloadAll()
  }
}

export async function deactivate(): Promise<void> {
  if (activeTeardown) {
    const fn = activeTeardown
    activeTeardown = null
    await fn()
  }
}
