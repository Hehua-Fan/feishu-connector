import type { WorkspaceOption } from '../../shared/types'
import type { Dictionary } from '../i18n'

function workspaceLabel(workspace: WorkspaceOption): string {
  const name = workspace.name.replace(/^refs\/heads\//, '')
  const branch = workspace.branch?.replace(/^refs\/heads\//, '')
  const prefix = workspace.project ? `${workspace.project} / ` : ''
  return `${prefix}${name}${branch && branch !== name ? ` (${branch})` : ''}`
}

export function WorkspaceSelect({ id, value, workspaces, t, onChange }: {
  id: string
  value: string
  workspaces: WorkspaceOption[]
  t: Dictionary
  onChange: (id: string) => void
}) {
  const selected = workspaces.find((workspace) => workspace.id === value)
  const activeSuffix = (workspace: WorkspaceOption) => workspace.isActive ? ` · ${t.workspaceActive}` : ''
  return (
    <select
      id={id}
      class="fab-select"
      value={value}
      title={selected ? workspaceLabel(selected) + activeSuffix(selected) : t.followActiveWorkspace}
      onChange={(e) => onChange(e.currentTarget.value)}
    >
      <option value="">{t.followActiveWorkspace}</option>
      {workspaces.map((workspace) => {
        const label = workspaceLabel(workspace)
        const suffix = activeSuffix(workspace)
        return (
          <option key={workspace.id} value={workspace.id}>
            {label + suffix}
          </option>
        )
      })}
    </select>
  )
}
