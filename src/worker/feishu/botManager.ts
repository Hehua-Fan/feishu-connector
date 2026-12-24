import * as Lark from '@larksuiteoapi/node-sdk'
import type { OrcaWorkerApi } from 'orca/worker'
import type { BotConfig, BotRuntimeStatus, FeishuChatType } from '../../shared/types'
import type { BotSecrets, BotStore } from '../store/botStore'
import { notifyUser } from '../store/hostCall'
import type { LogStore } from '../store/logStore'
import type { PluginManager } from '../plugins'
import { BotReplyLoopGuard } from './botLoopGuard'
import { MessageDeduper } from './dedupe'
import {
  parseFeishuMessageEvent,
  type ParsedFeishuMessage,
  type RawFeishuMessageEvent
} from './messageParser'
import { resolveLarkDomain } from './testConnection'
import { fetchVerifiedCardContent } from './contextFetcher'

export type CardActionPayload =
  | {
      botId: string
      action: 'approve' | 'reject'
      token: string
      operatorOpenId: string
      openMessageId?: string
    }
  | {
      botId: string
      action: 'followup'
      topicCursor?: string
      prompt: string
      chatId: string
      chatType: FeishuChatType
      threadId?: string
      operatorOpenId: string
      openMessageId?: string
    }
  | {
      botId: string
      action: 'fab_stop_task'
      sessionKey: string
      operatorOpenId: string
      openMessageId?: string
    }
  | {
      botId: string
      action: 'fab_switch_workspace'
      workspaceId: string
      operatorOpenId: string
      openMessageId?: string
    }
  | {
      botId: string
      action: 'custom'
      customAction: string
      actionValue: Record<string, unknown>
      selectedOption?: string
      formValue?: Record<string, unknown>
      actionTag?: string
      actionName?: string
      operatorOpenId: string
      openMessageId?: string
      openChatId?: string
    }

export interface CardActionResponse {
  toast?: { type: 'info' | 'success' | 'warning' | 'error'; content: string }
  card?: { type: 'raw'; data: Record<string, unknown> }
}

interface ManagedConnection {
  client?: Lark.Client
  wsClient?: Lark.WSClient
  startedAtMs: number
  stopped: boolean
}

export interface BotManagerHandlers {
  onMessage: (bot: BotConfig, client: Lark.Client, msg: ParsedFeishuMessage) => Promise<void>
  onMessageRecalled?: (botId: string, messageId: string, chatId?: string) => Promise<void> | void
  onCardAction: (
    bot: BotConfig,
    client: Lark.Client,
    payload: CardActionPayload
  ) => Promise<CardActionResponse>
  onRuntimeChange: (botId: string, runtime: BotRuntimeStatus) => void
}

// SDK 1.77 reads data.URL before checking the endpoint's error code. Some
// rejected credentials come back without data at all. Keep the code visible
// to the SDK so its terminal-error callback can report the rejected connection.
function normalizeEndpointReply<T>(reply: T): T {
  if (reply && typeof reply === 'object' && 'code' in reply &&
      typeof reply.code === 'number' && reply.code !== 0 &&
      (!('data' in reply) || reply.data == null)) {
    return { ...reply, data: {} }
  }
  return reply
}

const wsHttpInstance: Lark.HttpInstance = Object.create(Lark.defaultHttpInstance)
wsHttpInstance.request = async <T = unknown, R = T, D = unknown>(opts: Lark.HttpRequestOptions<D>): Promise<R> => {
  try {
    // The SDK's response interceptor returns the response body, not the Axios envelope.
    const reply = await Lark.defaultHttpInstance.request<T, R, D>(opts)
    return normalizeEndpointReply(reply as R)
  } catch (err) {
    const response = (err as { response?: { status?: number } } | null)?.response
    if (response?.status === 401 || response?.status === 403) {
      return { code: 514, msg: 'App ID or App Secret was rejected by Feishu / Lark.', data: {} } as R
    }
    throw err
  }
}

export class FeishuBotManager {
  private readonly connections = new Map<string, ManagedConnection>()
  private readonly botStartedAtMs = new Map<string, number>()
  private readonly runtimes = new Map<string, BotRuntimeStatus>()
  private readonly deduper = new MessageDeduper()
  readonly botLoopGuard = new BotReplyLoopGuard()
  private readonly orca: OrcaWorkerApi
  private readonly botStore: BotStore
  private readonly logs: LogStore
  private readonly plugins: PluginManager
  private readonly handlers: BotManagerHandlers

  constructor(
    orca: OrcaWorkerApi,
    botStore: BotStore,
    logs: LogStore,
    plugins: PluginManager,
    handlers: BotManagerHandlers
  ) {
    this.orca = orca
    this.botStore = botStore
    this.logs = logs
    this.plugins = plugins
    this.handlers = handlers
  }

  getRuntime(botId: string): BotRuntimeStatus {
    let rt = this.runtimes.get(botId)
    if (!rt) {
      rt = { state: 'stopped', reconnectAttempt: 0, activeTasks: 0 }
      this.runtimes.set(botId, rt)
    }
    return rt
  }

  getClient(botId: string): Lark.Client | undefined {
    return this.connections.get(botId)?.client
  }

  wrapOutboundRecording(botId: string, client: Lark.Client): void {
    const messageApi = client?.im?.v1?.message as
      | {
          reply?: (...args: unknown[]) => Promise<{ data?: { message_id?: string } }>
          create?: (...args: unknown[]) => Promise<{ data?: { message_id?: string } }>
          __fabOutboundWrapped?: boolean
        }
      | undefined
    if (!messageApi || messageApi.__fabOutboundWrapped) return
    const record = (res: { data?: { message_id?: string } } | undefined) => {
      this.botLoopGuard.recordOutboundMessage(botId, res?.data?.message_id)
      return res ?? {}
    }
    if (typeof messageApi.reply === 'function') {
      const originalReply = messageApi.reply.bind(messageApi)
      messageApi.reply = async (...args: unknown[]) => record(await originalReply(...args))
    }
    if (typeof messageApi.create === 'function') {
      const originalCreate = messageApi.create.bind(messageApi)
      messageApi.create = async (...args: unknown[]) => record(await originalCreate(...args))
    }
    messageApi.__fabOutboundWrapped = true
  }

  getBotStartedAtMs(botId: string): number | undefined {
    return this.connections.get(botId)?.startedAtMs ?? this.botStartedAtMs.get(botId)
  }

  adjustActiveTasks(botId: string, delta: number): void {
    const rt = this.getRuntime(botId)
    rt.activeTasks = Math.max(0, rt.activeTasks + delta)
    this.emitRuntime(botId, rt)
  }

  private emitRuntime(botId: string, rt: BotRuntimeStatus): void {
    this.runtimes.set(botId, { ...rt })
    this.handlers.onRuntimeChange(botId, { ...rt })
  }

  async startBot(botId: string): Promise<void> {
    this.closeConnection(botId)
    const config = this.botStore.getConfig(botId)
    if (!config?.enabled) {
      this.stopBot(botId)
      return
    }

    const startedAtMs = Date.now()
    const managed: ManagedConnection = { startedAtMs, stopped: false }
    this.botStartedAtMs.set(botId, startedAtMs)
    this.connections.set(botId, managed)
    this.emitRuntime(botId, {
      state: 'connecting',
      reconnectAttempt: 0,
      activeTasks: this.getRuntime(botId).activeTasks
    })
    try {
      // WSClient.start silently returns for malformed IDs instead of firing onError.
      if (!/^cli_[0-9a-fA-F]{16}$/.test(config.appId)) {
        throw new Error('Invalid App ID format: expected cli_ followed by 16 hexadecimal characters.')
      }
      const secrets = await this.botStore.getSecrets(botId)
      if (managed.stopped) return
      if (!secrets?.appSecret) throw new Error('Missing App Secret in encrypted store')

      await this.connect(botId, config, managed, secrets)
    } catch (err) {
      this.connectionFailed(botId, config.name, managed, err)
    }
  }

  private async connect(
    botId: string,
    config: BotConfig,
    managed: ManagedConnection,
    secrets: BotSecrets
  ): Promise<void> {
    const domain = resolveLarkDomain(config.domain)
    const client = new Lark.Client({
      appId: config.appId,
      appSecret: secrets.appSecret,
      domain,
      loggerLevel: Lark.LoggerLevel.error
    })
    this.wrapOutboundRecording(botId, client)

    const markConnected = () => {
      if (managed.stopped) return
      const connectedAt = Date.now()
      this.logs.info('feishu', `WebSocket connected for "${config.name}" (${config.domain})`, botId)
      this.emitRuntime(botId, {
        state: 'connected',
        connectedAt,
        reconnectAttempt: 0,
        activeTasks: this.getRuntime(botId).activeTasks
      })
      const latestCfg = this.botStore.getConfig(botId) ?? config
      void this.plugins.runEventHooks({
        bot: latestCfg,
        event: 'bot.connected',
        payload: { connectedAt, domain: latestCfg.domain }
      })
    }
    const wsClient = new Lark.WSClient({
      appId: config.appId,
      appSecret: secrets.appSecret,
      domain,
      loggerLevel: Lark.LoggerLevel.warn,
      httpInstance: wsHttpInstance,
      autoReconnect: true,
      onReady: markConnected,
      onReconnected: markConnected,
      onReconnecting: () => {
        if (managed.stopped) return
        this.emitRuntime(botId, {
          state: 'reconnecting',
          reconnectAttempt: 1,
          activeTasks: this.getRuntime(botId).activeTasks
        })
      },
      onError: (err) => this.connectionFailed(botId, config.name, managed, err)
    })
    managed.client = client
    managed.wsClient = wsClient

    const eventDispatcher = new Lark.EventDispatcher({
      verificationToken: secrets.verificationToken || '',
      encryptKey: secrets.encryptKey || ''
    }).register({
      'im.message.receive_v1': async (rawData: unknown) => {
        if (managed.stopped) return
        const latestCfg = this.botStore.getConfig(botId)
        if (!latestCfg || !latestCfg.enabled) return

        const raw = rawData as RawFeishuMessageEvent
        const early = await this.plugins.runBeforeMessageParseHooks({
          bot: latestCfg,
          rawEvent: raw,
          fetchCardContent: (chatId, messageId) =>
            fetchVerifiedCardContent({ client, chatId, messageId })
        })
        if (early.handled) return

        const parsed = parseFeishuMessageEvent(raw, latestCfg.botOpenId, latestCfg.name)
        if (!parsed) return
        if (!this.deduper.markIfNew(`${botId}::${parsed.messageId}`)) {
          this.logs.info('feishu', `Duplicate message ignored (${parsed.messageId})`, botId)
          return
        }
        if (this.botLoopGuard.shouldIgnore(botId, parsed)) {
          this.logs.info('feishu', `Bot loop guard ignored message ${parsed.messageId}`, botId)
          return
        }

        // Immediately ACK within 3s by dispatching business logic asynchronously
        void this.handlers.onMessage(latestCfg, client, parsed).catch((err) => {
          this.logs.error(
            'feishu',
            `Unhandled error processing message ${parsed.messageId}: ${String(err)}`,
            botId
          )
        })
      },
      // The bridge adds/removes a working reaction itself. Register no-op
      // handlers so the SDK does not warn about these events on every task.
      'im.message.reaction.created_v1': async () => {},
      'im.message.reaction.deleted_v1': async () => {},
      'im.message.recalled_v1': async (rawData: unknown) => {
        if (managed.stopped) return
        const evt = rawData as
          | { message_id?: string; chat_id?: string; event?: { message_id?: string; chat_id?: string } }
          | null
          | undefined
        const messageId = (evt?.message_id ?? evt?.event?.message_id ?? '').trim()
        const chatId = (evt?.chat_id ?? evt?.event?.chat_id ?? '').trim() || undefined
        if (!messageId) return
        // A retried receive may arrive after its recall. Never start it in that case.
        this.deduper.markIfNew(`${botId}::${messageId}`)
        try {
          await this.handlers.onMessageRecalled?.(botId, messageId, chatId)
          const latestCfg = this.botStore.getConfig(botId)
          if (latestCfg) {
            void this.plugins.runEventHooks({
              bot: latestCfg,
              event: 'message.recalled',
              payload: { messageId, ...(chatId ? { chatId } : {}) }
            })
          }
        } catch (err) {
          this.logs.error('feishu', `Unhandled error handling recalled message ${messageId}: ${String(err)}`, botId)
        }
      },
      'card.action.trigger': async (rawData: unknown) => {
        if (managed.stopped) return {}
        const latestCfg = this.botStore.getConfig(botId)
        if (!latestCfg?.enabled) return {}

        const evt = rawData as {
          operator?: { open_id?: string }
          context?: { open_message_id?: string; open_chat_id?: string }
          action?: {
            value?: Record<string, unknown>
            option?: string
            form_value?: Record<string, unknown>
            tag?: string
            name?: string
          }
        }
        const rawVal = evt?.action?.value
        const val =
          rawVal && typeof rawVal === 'object' && !Array.isArray(rawVal)
            ? rawVal
            : undefined
        const actionNameStr = typeof val?.action === 'string' ? val.action.trim() : ''
        const hasFormOrOption =
          Boolean(evt?.action?.form_value && typeof evt.action.form_value === 'object') ||
          typeof evt?.action?.option === 'string' ||
          typeof evt?.action?.name === 'string'

        if (!actionNameStr && !val && !hasFormOrOption) {
          return { toast: { type: 'warning', content: 'Invalid action payload' } }
        }

        try {
          if (actionNameStr === 'fab_stop_task') {
            if (typeof val?.sessionKey !== 'string') {
              return { toast: { type: 'warning', content: 'Invalid action payload' } }
            }
            return await this.handlers.onCardAction(latestCfg, client, {
              botId,
              action: 'fab_stop_task',
              sessionKey: val.sessionKey,
              operatorOpenId: evt.operator?.open_id ?? '',
              openMessageId: evt.context?.open_message_id
            })
          }

          if (actionNameStr === 'fab_switch_workspace') {
            const workspaceId =
              typeof evt.action?.option === 'string' && evt.action.option.trim()
                ? evt.action.option.trim()
                : typeof val?.workspaceId === 'string'
                  ? val.workspaceId.trim()
                  : ''
            if (!workspaceId) {
              return { toast: { type: 'warning', content: '未选择有效工作区' } }
            }
            return await this.handlers.onCardAction(latestCfg, client, {
              botId,
              action: 'fab_switch_workspace',
              workspaceId,
              operatorOpenId: evt.operator?.open_id ?? '',
              openMessageId: evt.context?.open_message_id
            })
          }

          if (actionNameStr.startsWith('fab_')) {
            return { toast: { type: 'warning', content: 'Unknown reserved host action' } }
          }

          if (actionNameStr === 'followup') {
            if (typeof val?.prompt !== 'string') {
              return { toast: { type: 'warning', content: 'Invalid action payload' } }
            }
            if (evt.context?.open_chat_id && val.chatId && evt.context.open_chat_id !== val.chatId) {
              return { toast: { type: 'warning', content: '请在原会话中使用快捷追问。' } }
            }
            const chatId =
              typeof val.chatId === 'string' && val.chatId
                ? val.chatId
                : (evt.context?.open_chat_id ?? '')
            const chatType: FeishuChatType =
              val.chatType === 'topic' ? 'topic' : val.chatType === 'group' ? 'group' : 'p2p'
            return await this.handlers.onCardAction(latestCfg, client, {
              botId,
              action: 'followup',
              prompt: val.prompt,
              ...(typeof val.topicCursor === 'string' ? { topicCursor: val.topicCursor } : {}),
              chatId,
              chatType,
              ...(typeof val.threadId === 'string' && val.threadId ? { threadId: val.threadId } : {}),
              operatorOpenId: evt.operator?.open_id ?? '',
              openMessageId: evt.context?.open_message_id
            })
          }

          if (actionNameStr === 'approve' || actionNameStr === 'reject') {
            if (typeof val?.token !== 'string') {
              return { toast: { type: 'warning', content: 'Invalid action payload' } }
            }
            return await this.handlers.onCardAction(latestCfg, client, {
              botId,
              action: actionNameStr,
              token: val.token,
              operatorOpenId: evt.operator?.open_id ?? '',
              openMessageId: evt.context?.open_message_id
            })
          }

          // Non-reserved custom card button / select / form callback -> forward to plugins
          const customAction =
            actionNameStr ||
            (typeof evt.action?.name === 'string' && evt.action.name.trim()
              ? evt.action.name.trim()
              : 'custom')
          return await this.handlers.onCardAction(latestCfg, client, {
            botId,
            action: 'custom',
            customAction,
            actionValue: val ?? {},
            ...(typeof evt.action?.option === 'string' ? { selectedOption: evt.action.option } : {}),
            ...(evt.action?.form_value && typeof evt.action.form_value === 'object'
              ? { formValue: evt.action.form_value }
              : {}),
            ...(typeof evt.action?.tag === 'string' ? { actionTag: evt.action.tag } : {}),
            ...(typeof evt.action?.name === 'string' ? { actionName: evt.action.name } : {}),
            operatorOpenId: evt.operator?.open_id ?? '',
            openMessageId: evt.context?.open_message_id,
            openChatId: evt.context?.open_chat_id
          })
        } catch (err) {
          this.logs.error('feishu', `Card action error: ${String(err)}`, botId)
          return { toast: { type: 'error', content: 'Action failed' } }
        }
      }
    })

    if (managed.stopped) {
      wsClient.close({ force: true })
      return
    }
    // start() schedules the SDK handshake. Only onReady / onReconnected
    // prove that the socket is actually open.
    await wsClient.start({ eventDispatcher })
    if (managed.stopped) {
      wsClient.close({ force: true })
    }
  }

  private connectionFailed(botId: string, botName: string, managed: ManagedConnection, err: unknown): void {
    if (managed.stopped) return
    const errMsg = this.logs.sanitize(err instanceof Error ? err.message : String(err))
    this.closeConnection(botId)
    this.logs.error('feishu', `WebSocket connection failed: ${errMsg}`, botId)
    this.emitRuntime(botId, {
      state: 'error',
      lastError: errMsg,
      reconnectAttempt: this.getRuntime(botId).reconnectAttempt,
      activeTasks: this.getRuntime(botId).activeTasks
    })
    void notifyUser(this.orca, `Feishu Bot "${botName}"`, errMsg)
    const latestCfg = this.botStore.getConfig(botId)
    if (latestCfg) {
      void this.plugins.runEventHooks({
        bot: latestCfg,
        event: 'bot.error',
        payload: { error: errMsg }
      })
    }
  }

  private closeConnection(botId: string): void {
    const existing = this.connections.get(botId)
    if (!existing) return
    existing.stopped = true
    this.connections.delete(botId)
    try {
      existing.wsClient?.close({ force: true })
      this.logs.info('feishu', 'WebSocket connection closed', botId)
    } catch {
      // Ignore close errors; callbacks on this connection are now stale.
    }
  }

  stopBot(botId: string): void {
    const hadConn = this.connections.has(botId)
    this.closeConnection(botId)
    this.botStartedAtMs.delete(botId)
    this.emitRuntime(botId, {
      state: 'stopped',
      reconnectAttempt: 0,
      activeTasks: 0
    })
    if (hadConn) {
      const latestCfg = this.botStore.getConfig(botId)
      if (latestCfg) {
        void this.plugins.runEventHooks({
          bot: latestCfg,
          event: 'bot.disconnected',
          payload: { stoppedAt: Date.now() }
        })
      }
    }
  }

  async syncAllEnabled(): Promise<void> {
    for (const cfg of this.botStore.listConfigs()) {
      if (cfg.enabled) {
        // Isolate each bot startup so one failure does not block others
        void this.startBot(cfg.id).catch((err) => {
          this.logs.error('feishu', `Auto-start failed: ${String(err)}`, cfg.id)
        })
      }
    }
  }

  stopAll(): void {
    for (const id of this.connections.keys()) this.stopBot(id)
  }
}
