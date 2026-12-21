import { useRef, useState } from 'preact/hooks'
import type { SessionRecord } from '../../shared/types'
import type { Dictionary } from '../i18n'
import { requestWorker } from '../rpc'

export function GroupMessageComposer({ session, enabled, target, sendLabel, open, onClose, onSent, t }: {
  session: SessionRecord
  enabled: boolean
  target: string
  sendLabel: string
  open: boolean
  onClose: () => void
  onSent: (sentTarget: string) => void
  t: Dictionary
}) {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const pending = useRef(false)
  const requestId = useRef('')

  if (!open) return null

  async function send() {
    if (pending.current || !enabled || !text.trim()) return
    pending.current = true
    setSending(true)
    setError('')
    try {
      // Reuse the UUID on retry if delivery succeeded but the acknowledgement was lost.
      if (!requestId.current) {
        const bytes = crypto.getRandomValues(new Uint8Array(16))
        requestId.current = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
      }
      await requestWorker('sessions.sendGroupText', {
        botId: session.botId, sessionKey: session.sessionKey, text, uuid: requestId.current
      })
      requestId.current = ''
      setText('')
      onClose()
      onSent(target)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      pending.current = false
      setSending(false)
    }
  }

  return (
    <div class="fab-session-target">
      <label class="fab-field">
        <span>{t.groupMessageTo} {target}</span>
        <textarea class="fab-textarea" rows={3} autoFocus value={text} disabled={sending}
          onInput={e => {
            requestId.current = ''
            setText(e.currentTarget.value)
            setError('')
          }}
        />
      </label>
      <div class="fab-session-target-actions">
        <button type="button" class="fab-btn fab-btn-primary fab-btn-sm"
          disabled={sending || !enabled || !text.trim()} onClick={() => void send()}>
          {sending ? t.groupSending : sendLabel}
        </button>
        <button type="button" class="fab-btn fab-btn-sm" disabled={sending} onClick={() => {
          onClose()
          setText('')
          setError('')
          requestId.current = ''
        }}>{t.cancel}</button>
      </div>
      {error && <div class="fab-error-text" role="alert">{error}</div>}
    </div>
  )
}
