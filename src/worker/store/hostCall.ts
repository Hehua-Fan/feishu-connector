import type { OrcaWorkerApi } from 'orca/worker'
import type { HostCapabilitiesReport, OrcaEnvironmentOption, WorkspaceOption } from '../../shared/types'
import { listOrcaEnvironments, listOrcaWorkspaces } from '../agents/orcaSessionRunner'

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

interface MaybeHostError {
  code?: string
  message?: string
  retryable?: boolean
  retryAfterMs?: number
}

/**
 * Calls a host method with automatic retry on `rate_limited` honoring `retryAfterMs`.
 */
export async function callHostWithRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 4
): Promise<T> {
  let attempt = 0
  while (true) {
    try {
      return await fn()
    } catch (err) {
      attempt += 1
      const e = err as MaybeHostError | null
      if (e?.code === 'rate_limited' && attempt < maxAttempts) {
        const delay = typeof e.retryAfterMs === 'number' && e.retryAfterMs > 0
          ? Math.min(e.retryAfterMs, 15_000)
          : 500 * attempt
        await sleep(delay)
        continue
      }
      throw err
    }
  }
}

export async function probeHostCapabilities(
  orca: OrcaWorkerApi
): Promise<HostCapabilitiesReport> {
  const hasStorage = orca.host.has('storage.get') && orca.host.has('storage.set')
  const hasSecrets = orca.host.has('secrets.get') && orca.host.has('secrets.set')
  const hasNotifications = orca.host.has('notifications.show')
  const hasWorkspaceRead = orca.host.has('workspace.readContext')
  const hasStatusBar = orca.host.has('statusBar.update')

  let secretsProtection: HostCapabilitiesReport['secretsProtection'] = 'unknown'
  if (orca.host.has('secrets.protection')) {
    try {
      const res = await callHostWithRetry(() => orca.host.call('secrets.protection', {}))
      secretsProtection = res.status
    } catch {
      secretsProtection = 'unknown'
    }
  }

  return {
    apiMajor: orca.api.major,
    apiMinor: orca.api.minor,
    hasStorage,
    hasSecrets,
    hasNotifications,
    hasWorkspaceRead,
    hasStatusBar,
    secretsProtection
  }
}

function hostWorkspaceSelector(id: string, kind: 'worktree' | 'folder'): string {
  if (id.startsWith('folder:') || id.startsWith('id:')) return id
  return kind === 'folder' ? `folder:${id}` : `id:${id}`
}

export async function readWorkspaceDefaults(
  orca: OrcaWorkerApi
): Promise<{
  environments: OrcaEnvironmentOption[]
  defaultWorkspaceId: string
  defaultCwd: string
  workspaces: WorkspaceOption[]
}> {
  const hostWorkspaces: WorkspaceOption[] = []
  let focusedWorkspaceId = ''

  const [environments] = await Promise.all([
    listOrcaEnvironments().catch((): OrcaEnvironmentOption[] => [
      { id: 'local', name: 'local', kind: 'local', connected: true }
    ])
  ])

  if (orca.host.has('workspace.list')) {
    try {
      const list = await callHostWithRetry(() => orca.host.call('workspace.list', {}))
      for (const ws of list.workspaces) {
        if (ws.hostId && ws.hostId !== 'local') continue
        const kind = ws.kind === 'folder' ? 'folder' : 'worktree'
        hostWorkspaces.push({
          id: ws.id,
          environment: 'local',
          selector: hostWorkspaceSelector(ws.id, kind),
          name: ws.name,
          project: ws.project ?? null,
          path: ws.path,
          branch: ws.branch,
          kind,
          hostId: 'local'
        })
      }
    } catch {
      // Optional degradation
    }
  }

  if (orca.host.has('workspace.readContext')) {
    try {
      const ctx = await callHostWithRetry(() => orca.host.call('workspace.readContext', {}))
      if (ctx?.workspaceId) focusedWorkspaceId = ctx.workspaceId
    } catch {
      // Optional degradation
    }
  }

  // Fetch local + every connected remote/SSH environment's workspaces in parallel
  const connectedRemoteEnvs = environments.filter((e) => e.id !== 'local' && e.connected)
  const [richLocal, ...remoteResults] = await Promise.all([
    listOrcaWorkspaces('local').catch(() => null),
    ...connectedRemoteEnvs.map((env) => listOrcaWorkspaces(env.id).catch(() => null))
  ])

  const localMerged: WorkspaceOption[] = []
  if (richLocal && richLocal.workspaces.length > 0) {
    localMerged.push(...richLocal.workspaces)
    const byId = new Map(localMerged.map((w) => [w.id, w]))
    for (const hw of hostWorkspaces) {
      const existing = byId.get(hw.id)
      if (!existing) {
        localMerged.push(hw)
        byId.set(hw.id, hw)
      } else {
        if (!existing.selector) existing.selector = hw.selector
        if (!existing.kind) existing.kind = hw.kind
        if (!existing.hostId) existing.hostId = hw.hostId
        if (!existing.path) existing.path = hw.path
        if (existing.project == null) existing.project = hw.project
      }
    }
  } else {
    localMerged.push(...hostWorkspaces)
  }

  const activeId = focusedWorkspaceId || richLocal?.defaultWorkspaceId || ''
  const active =
    localMerged.find((w) => w.id === activeId) ??
    localMerged.find((w) => w.isActive) ??
    localMerged[0]
  for (const w of localMerged) {
    if (w.id === activeId) w.isActive = true
    else if (activeId) w.isActive = false
  }

  const remoteWorkspaces: WorkspaceOption[] = []
  for (const res of remoteResults) {
    if (res?.workspaces?.length) {
      remoteWorkspaces.push(...res.workspaces)
    }
  }

  return {
    environments,
    defaultWorkspaceId: active?.id ?? '',
    defaultCwd: active?.path ?? richLocal?.defaultCwd ?? '',
    workspaces: [...localMerged, ...remoteWorkspaces]
  }
}

export async function notifyUser(
  orca: OrcaWorkerApi,
  title: string,
  body?: string
): Promise<void> {
  if (!orca.host.has('notifications.show')) return
  try {
    await callHostWithRetry(() =>
      orca.host.call('notifications.show', body ? { title, body } : { title })
    )
  } catch {
    // Notifications are best-effort
  }
}

export async function updateStatusBar(
  orca: OrcaWorkerApi,
  params: {
    text: string
    tone: 'neutral' | 'accent' | 'success' | 'warning' | 'danger'
    tooltip: string
  }
): Promise<void> {
  if (!orca.host.has('statusBar.update')) return
  try {
    await callHostWithRetry(() =>
      orca.host.call('statusBar.update', {
        id: 'feishu-status',
        icon: 'bot',
        text: params.text,
        tone: params.tone,
        tooltip: params.tooltip
      })
    )
  } catch {
    // Status bar update is best-effort
  }
}
