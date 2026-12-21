import { useState } from 'preact/hooks'
import type { Dictionary } from '../i18n'
import { requestWorker } from '../rpc'
import { Modal } from './Modal'

export function BackupModal({
  onClose,
  onImported,
  notify,
  t
}: {
  onClose: () => void
  onImported: () => Promise<void> | void
  notify: (msg: string) => void
  t: Dictionary
}) {
  const [jsonText, setJsonText] = useState('')
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState<{ added: string[]; updated: string[] } | null>(null)
  const [error, setError] = useState('')

  async function handleExport() {
    setBusy(true)
    setError('')
    try {
      const res = await requestWorker('backup.export', undefined)
      setJsonText(res.json)
      setPreview(null)
      notify(`已导出 ${res.botCount} 个机器人配置（已剥离所有密钥）`)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleDryRun() {
    setBusy(true)
    setError('')
    setPreview(null)
    try {
      const res = await requestWorker('backup.import', { json: jsonText, dryRun: true })
      if (!res.ok) {
        setError(res.error || '备份校验失败')
      } else {
        setPreview({ added: res.added ?? [], updated: res.updated ?? [] })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  async function handleApply() {
    setBusy(true)
    setError('')
    try {
      const res = await requestWorker('backup.import', { json: jsonText, dryRun: false })
      if (!res.ok) {
        setError(res.error || '导入失败')
      } else {
        await onImported()
        notify(`导入成功：新增 ${res.added?.length ?? 0}，更新 ${res.updated?.length ?? 0}`)
        onClose()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="配置备份与导入（脱敏）" onClose={onClose} testId="backup-modal" style={{ maxWidth: 580 }}>
      <div class="fab-card-header" style="align-items: flex-start;">
        <div class="fab-stack" style="gap: 4px;">
          <h3 class="fab-card-title">配置备份与导入（脱敏）</h3>
          <div class="fab-hint">
            导出不包含 App Secret、Verification Token、Encrypt Key；导入支持先预览变更，新增机器人需手动补填密钥后再启用。
          </div>
        </div>
        <button type="button" class="fab-btn fab-btn-sm" onClick={onClose}>
          {t.chatPickerClose}
        </button>
      </div>

      <div class="fab-session-target-actions">
        <button type="button" class="fab-btn fab-btn-sm" disabled={busy} onClick={() => void handleExport()}>
          导出当前配置
        </button>
        <button
          type="button"
          class="fab-btn fab-btn-sm"
          disabled={busy || !jsonText.trim()}
          onClick={() => void handleDryRun()}
        >
          预览导入（Dry-Run）
        </button>
        <button
          type="button"
          class="fab-btn fab-btn-primary fab-btn-sm"
          disabled={busy || !preview}
          onClick={() => void handleApply()}
        >
          确认导入
        </button>
      </div>

      <textarea
        class="fab-textarea"
        style="min-height: 200px; font-family: var(--fab-mono); font-size: 11.5px;"
        placeholder="点击「导出当前配置」生成备份 JSON，或粘贴已有备份 JSON 后点击「预览导入」。"
        value={jsonText}
        onInput={(e) => {
          setJsonText(e.currentTarget.value)
          setPreview(null)
          setError('')
        }}
      />

      {error && <div class="fab-error-text" role="alert">{error}</div>}
      {preview && (
        <div class="fab-alert fab-alert-info" role="status">
          预览结果：将新增 <strong>{preview.added.length}</strong> 个
          {preview.added.length > 0 ? `（${preview.added.join('、')}）` : ''}，更新{' '}
          <strong>{preview.updated.length}</strong> 个
          {preview.updated.length > 0 ? `（${preview.updated.join('、')}）` : ''}。
        </div>
      )}
    </Modal>
  )
}
