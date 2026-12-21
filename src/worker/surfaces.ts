import { readdir, readFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { findBinary, probeVersion, spawnCli } from './agents/cliRunner'
import { resolveOrcaBinary } from './agents/orcaSessionRunner'

export interface OrcaHomeBot {
  id: string
  name: string
  agent: string
  paused: boolean
  specialty: string
  homeChats: number
  folder: string
  boundProject: string
}

export interface OrcaAutomationItem {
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

export interface LarkCliSurface {
  installed: boolean
  binaryPath: string
  version: string
  actions: Array<{ id: 'send' | 'search' | 'mention' | 'pin'; command: string }>
}

export interface ConnectorSurfaces {
  bots: OrcaHomeBot[]
  automations: OrcaAutomationItem[]
  items: Array<{ automationId: string; lastRunStatus: string; lastRunAt: number | null }>
  scans: OrcaAutomationItem[]
  larkCli: LarkCliSurface
  errors: string[]
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : null
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function unwrapResult(raw: string): unknown {
  const parsed = JSON.parse(raw) as unknown
  const rec = asRecord(parsed)
  if (rec && 'result' in rec) return rec.result
  return parsed
}

async function runOrcaJson(args: string[]): Promise<unknown> {
  const orcaBin = await resolveOrcaBinary()
  if (!orcaBin) throw new Error('Orca CLI unavailable')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const res = await spawnCli({
      binaryPath: orcaBin,
      args: [...args, '--json'],
      signal: controller.signal
    })
    if (res.aborted) throw new Error(`orca ${args.join(' ')} timed out`)
    if (res.exitCode !== 0) {
      throw new Error((res.stderr || res.stdout || `orca ${args.join(' ')} failed`).trim())
    }
    return unwrapResult(res.stdout)
  } finally {
    clearTimeout(timer)
  }
}

function isFifteenMinuteScan(rrule: string, name: string): boolean {
  const rule = rrule.toUpperCase()
  if (rule.includes('FREQ=MINUTELY') && /INTERVAL=15(?:;|$)/.test(rule)) return true
  if (rule.includes('FREQ=MINUTELY') && !rule.includes('INTERVAL=')) return false
  return /15\s*-?\s*min/i.test(name) || /每\s*15\s*分钟/.test(name)
}

async function readBoundProject(folder: string): Promise<string> {
  try {
    const raw = await readFile(path.join(folder, 'bot.json'), 'utf8')
    const rec = asRecord(JSON.parse(raw) as unknown)
    return asString(rec?.project) || asString(rec?.cwd) || asString(rec?.workspace) || folder
  } catch {
    return folder
  }
}

async function listBotFolders(): Promise<Map<string, string>> {
  const root = path.join(os.homedir(), '.orca', 'bots')
  const map = new Map<string, string>()
  try {
    const entries = await readdir(root, { withFileTypes: true })
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      const folder = path.join(root, entry.name)
      try {
        const rec = asRecord(JSON.parse(await readFile(path.join(folder, 'bot.json'), 'utf8')) as unknown)
        const id = asString(rec?.id)
        if (id) map.set(id, folder)
      } catch {
        // Skip unreadable bot folders.
      }
    }
  } catch {
    // No local bot home yet.
  }
  return map
}

async function readHomeBots(errors: string[]): Promise<OrcaHomeBot[]> {
  const folders = await listBotFolders()
  try {
    const result = asRecord(await runOrcaJson(['bot', 'list']))
    const rows = Array.isArray(result?.bots) ? result.bots : []
    const bots: OrcaHomeBot[] = []
    for (const row of rows) {
      const rec = asRecord(row)
      if (!rec) continue
      const id = asString(rec.id)
      const folder = folders.get(id) ?? ''
      const chats = asRecord(rec.chats)
      bots.push({
        id,
        name: asString(rec.name) || id,
        agent: asString(rec.agent),
        paused: rec.paused === true,
        specialty: asString(rec.specialty),
        homeChats: asNumber(chats?.count) ?? 0,
        folder,
        boundProject: folder ? await readBoundProject(folder) : ''
      })
    }
    return bots
  } catch (err) {
    errors.push(err instanceof Error ? err.message : String(err))
    return []
  }
}

async function readAutomations(errors: string[]): Promise<{
  automations: OrcaAutomationItem[]
  items: ConnectorSurfaces['items']
}> {
  try {
    const result = asRecord(await runOrcaJson(['automations', 'list']))
    const usageById = new Map<string, { lastRunStatus: string; lastRunAt: number | null }>()
    const items: ConnectorSurfaces['items'] = []
    for (const row of Array.isArray(result?.items) ? result.items : []) {
      const rec = asRecord(row)
      if (!rec) continue
      const usage = asRecord(rec.usageSummary)
      const automationId = asString(rec.automationId)
      const lastRunStatus = asString(usage?.lastRunStatus)
      const lastRunAt = asNumber(usage?.lastRunAt)
      usageById.set(automationId, { lastRunStatus, lastRunAt })
      items.push({ automationId, lastRunStatus, lastRunAt })
    }
    const automations: OrcaAutomationItem[] = []
    for (const row of Array.isArray(result?.automations) ? result.automations : []) {
      const rec = asRecord(row)
      if (!rec) continue
      const id = asString(rec.id)
      const bot = asRecord(rec.bot)
      const usage = usageById.get(id)
      const rrule = asString(rec.rrule)
      const name = asString(rec.name) || id
      automations.push({
        id,
        name,
        enabled: rec.enabled !== false,
        rrule,
        botId: asString(bot?.botId),
        workspaceId: asString(rec.workspaceId),
        projectId: asString(rec.projectId),
        lastRunStatus: usage?.lastRunStatus ?? '',
        nextRunAt: asNumber(rec.nextRunAt),
        fifteenMinuteScan: isFifteenMinuteScan(rrule, name)
      })
    }
    return { automations, items }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : String(err))
    return { automations: [], items: [] }
  }
}

async function readLarkCli(): Promise<LarkCliSurface> {
  const binaryPath = (await findBinary('lark-cli')) ?? ''
  const version = binaryPath ? (await probeVersion(binaryPath)) ?? '' : ''
  return {
    installed: Boolean(binaryPath),
    binaryPath,
    version,
    actions: [
      { id: 'send', command: 'lark-cli send' },
      { id: 'search', command: 'lark-cli search' },
      { id: 'mention', command: 'lark-cli mention' },
      { id: 'pin', command: 'lark-cli pin' }
    ]
  }
}

export async function readConnectorSurfaces(): Promise<ConnectorSurfaces> {
  const errors: string[] = []
  const [bots, automationPack, larkCli] = await Promise.all([
    readHomeBots(errors),
    readAutomations(errors),
    readLarkCli()
  ])
  return {
    bots,
    automations: automationPack.automations,
    items: automationPack.items,
    scans: automationPack.automations.filter((item) => item.fifteenMinuteScan),
    larkCli,
    errors
  }
}
