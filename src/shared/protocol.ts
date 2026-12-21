import type {
  AgentInfo,
  AgentModelsInput,
  AgentModelsResult,
  BotCreateInput,
  BotRuntimeStatus,
  BotStats,
  BotUpdateInput,
  BotView,
  BridgePluginMeta,
  BridgeSnapshot,
  ConnectorSurfaces,
  ListBotChatsInput,
  ListBotChatsResult,
  LogEntry,
  QrAuthStartInput,
  QrAuthStartResult,
  QrAuthUpdateEvent,
  SessionRecord,
  TaskHistoryItem,
  TestConnectionInput,
  TestConnectionResult
} from './types'

export type {
  AgentInfo,
  AgentModelsInput,
  AgentModelsResult,
  BotCreateInput,
  BotRuntimeStatus,
  BotStats,
  BotUpdateInput,
  BotView,
  BridgePluginMeta,
  BridgeSnapshot,
  ConnectorSurfaces,
  ListBotChatsInput,
  ListBotChatsResult,
  LogEntry,
  QrAuthStartInput,
  QrAuthStartResult,
  QrAuthUpdateEvent,
  SessionRecord,
  TaskHistoryItem,
  TestConnectionInput,
  TestConnectionResult
}

declare module 'orca' {
  interface PluginRequests {
    'bridge.getState': {
      input: undefined
      output: BridgeSnapshot
    }
    'connector.getSurfaces': {
      input: undefined
      output: ConnectorSurfaces
    }
    'bots.create': {
      input: BotCreateInput
      output: { bot: BotView }
    }
    'bots.update': {
      input: BotUpdateInput
      output: { bot: BotView }
    }
    'bots.delete': {
      input: { id: string }
      output: { ok: true }
    }
    'bots.toggle': {
      input: { id: string; enabled: boolean }
      output: { bot: BotView }
    }
    'bots.reconnect': {
      input: { id: string }
      output: { bot: BotView }
    }
    'bots.testConnection': {
      input: TestConnectionInput
      output: TestConnectionResult
    }
    'bots.listChats': {
      input: ListBotChatsInput
      output: ListBotChatsResult
    }
    'bots.startQrAuth': {
      input: QrAuthStartInput
      output: QrAuthStartResult
    }
    'bots.cancelQrAuth': {
      input: { sessionId: string }
      output: { ok: true }
    }
    'agents.refresh': {
      input: undefined
      output: { agents: AgentInfo[] }
    }
    'agents.models': {
      input: AgentModelsInput
      output: AgentModelsResult
    }
    'sessions.options': {
      input: { botId: string; sessionKey: string }
      output: { id: string; title: string }[]
    }
    'sessions.select': {
      input: { botId: string; sessionKey: string; id: string | null }
      output: { ok: true }
    }
    'sessions.groupName': {
      input: { botId: string; sessionKey: string }
      output: { name: string | null }
    }
    'sessions.sendGroupText': {
      input: { botId: string; sessionKey: string; text: string; uuid: string }
      output: { messageId: string }
    }
    'sessions.clear': {
      input: { botId: string; sessionKey?: string }
      output: { ok: true }
    }
    'history.clear': {
      input: { botId?: string }
      output: { ok: true }
    }
    'logs.clear': {
      input: { botId?: string }
      output: { ok: true }
    }
    'plugins.import': {
      input: { sourcePath?: string; fileName?: string; code?: string }
      output: { plugin: BridgePluginMeta; plugins: BridgePluginMeta[] }
    }
    'plugins.reload': {
      input: undefined
      output: { plugins: BridgePluginMeta[]; errors: string[] }
    }
    'plugins.remove': {
      input: { id: string }
      output: { plugins: BridgePluginMeta[] }
    }
    'bridge.checkUpdate': {
      input: undefined
      output: {
        currentVersion: string
        latestVersion?: string
        hasUpdate: boolean
        releaseUrl?: string
        checkedAt: number
        error?: string
      }
    }
    'backup.export': {
      input: undefined
      output: { json: string; botCount: number }
    }
    'backup.import': {
      input: { json: string; dryRun?: boolean }
      output: {
        ok: boolean
        error?: string
        dryRun?: boolean
        added?: string[]
        updated?: string[]
      }
    }
  }

  interface PluginPanelEvents {
    'bridge.botUpdated': { bot: BotView }
    'bridge.botDeleted': { id: string }
    'bridge.botRuntime': { id: string; runtime: BotRuntimeStatus; stats: BotStats }
    'bridge.taskUpdated': { task: TaskHistoryItem }
    'bridge.sessionsUpdated': { botId: string; sessions: SessionRecord[] }
    'bridge.log': { entry: LogEntry }
    'bridge.agentsUpdated': { agents: AgentInfo[] }
    'bridge.pluginsUpdated': { plugins: BridgePluginMeta[] }
    'bridge.qrAuthUpdate': QrAuthUpdateEvent
  }
}
