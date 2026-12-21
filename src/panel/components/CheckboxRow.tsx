import { CheckStrokeIcon } from './Icons'

interface CheckboxRowProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  hint?: string
}

/**
 * A custom checkbox. Deliberately not a native label + hidden checkbox input:
 * focusing a visually hidden input inside Electron's panel can repaint the
 * whole frame white on macOS. A div with role="checkbox" keeps pointer and
 * keyboard behavior without that host quirk.
 */
export function CheckboxRow({ checked, onChange, label, hint }: CheckboxRowProps) {
  const toggle = () => onChange(!checked)

  return (
    <div
      class="fab-checkbox-row"
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
      onClick={toggle}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault()
          toggle()
        }
      }}
    >
      <span class={'fab-checkbox-box ' + (checked ? 'is-checked' : '')} aria-hidden="true">
        {checked && <CheckStrokeIcon size={11} />}
      </span>
      <span class="fab-checkbox-text">
        <span class="fab-checkbox-label">{label}</span>
        {hint && <span class="fab-checkbox-hint">{hint}</span>}
      </span>
    </div>
  )
}
