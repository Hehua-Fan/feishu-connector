import type { ComponentChildren } from 'preact'
import { useState } from 'preact/hooks'
import type { Dictionary } from '../i18n'
import { requestWorker } from '../rpc'

export function SessionTarget({
  botId,
  sessionKey,
  t,
  notify,
  extraActions
}: {
  botId: string
  sessionKey: string
  t: Dictionary
  notify: (message: string) => void
  extraActions?: ComponentChildren
}) {
  const [options, setOptions] = useState<{ id: string; title: string }[] | null>(null)
  const [busy, setBusy] = useState(false)

  async function select(id: string | null) {
    setBusy(true)
    try {
      await requestWorker('sessions.select', { botId, sessionKey, id })
      setOptions(null)
      notify(t.savedToast)
    } catch (err) {
      notify(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  async function toggleList() {
    if (options !== null) {
      setOptions(null)
      return
    }
    setBusy(true)
    try {
      setOptions(await requestWorker('sessions.options', { botId, sessionKey }))
    } catch (err) {
      notify(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div class="fab-session-target">
      <div class="fab-session-target-actions">
        <button
          type="button"
          class="fab-btn fab-btn-sm"
          disabled={busy}
          onClick={() => void select(null)}
        >
          {t.newSession}
        </button>
        <button
          type="button"
          class={`fab-btn fab-btn-sm ${options !== null ? 'fab-btn-primary' : ''}`}
          disabled={busy}
          onClick={() => void toggleList()}
        >
          {t.chooseSession}
        </button>
        {extraActions}
      </div>
      {options !== null &&
        (options.length > 0 ? (
          <div class="fab-session-target-picker">
            <select
              class="fab-select"
              aria-label={t.chooseSession}
              disabled={busy}
              value=""
              onChange={(e) => {
                if (e.currentTarget.value) void select(e.currentTarget.value)
              }}
            >
              <option value="">{t.chooseSession}…</option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title} · {o.id.slice(0, 8)}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div class="fab-session-target-empty">{t.noIdleChats}</div>
        ))}
    </div>
  )
}
