import type { AgentCapabilities, SafetyMode } from '../../shared/types'

export interface AgentDetectResult {
  available: boolean
  version?: string
  binaryPath?: string
  reason?: string
}

export interface AgentProcessStep {
  name: string
  state: string
}

export interface AgentStreamUpdate {
  text: string
  steps: AgentProcessStep[]
  /** Intermediate assistant messages (thinking/process) for the collapsible panel. */
  notes?: string[]
  waitingForInput?: boolean
}

export interface AgentRunTask {
  prompt: string
  systemPrompt?: string
  /** Inject the role/context block once into an already bound session. */
  injectSystemPrompt?: boolean
  model?: string
  /** Orca execution environment ('local' or remote/SSH environment name/id). */
  environment?: string
  /** Exact Orca workspace id (`<repo-id>::<path>` or `folder:<uuid>`). */
  workspaceId?: string
  /** Selector accepted by `orca --worktree` for that exact workspace. */
  workspaceSelector?: string
  /** Workspace display name / path, used only when the CLI cannot resolve the selector. */
  workspaceName?: string
  workspacePath?: string
  cwd?: string
  sessionKey: string
  safetyMode: SafetyMode
  signal: AbortSignal
}

export interface AgentRunResult {
  text: string
  ok: boolean
  aborted?: boolean
  resolvedAgentId?: string
  resolvedCwd?: string
  steps?: AgentProcessStep[]
  processNotes?: string[]
  exitCode?: number | null
  error?: string
}

export interface AgentAdapter {
  readonly id: string
  readonly displayName: string
  readonly capabilities: AgentCapabilities
  detect(): Promise<AgentDetectResult>
  run(
    task: AgentRunTask,
    onChunk?: (text: string, update?: AgentStreamUpdate) => void
  ): Promise<AgentRunResult>
}
