import { useEffect, useRef, useState } from 'preact/hooks'
import type { ChatDirectoryPage, ListBotChatsResult } from '../../shared/types'
import type { Dictionary } from '../i18n'
import { requestWorker } from '../rpc'
import type { ChatPickerTarget } from '../chatPickerState'
import { Modal } from './Modal'

interface ChatPickerProps {
  botId: string
  botName: string
  target: ChatPickerTarget | 'pluginChats'
  selectedChatId?: string
  t: Dictionary
  onClose: () => void
  onSelect: (chatId: string) => void
}

const PAGE_SIZE = 10

function errorMessage(status: ListBotChatsResult['status'], t: Dictionary): string {
  if (status === 'permission_denied') return t.chatPickerErrorPermission
  if (status === 'identity_unavailable') return t.chatPickerErrorIdentity
  return t.chatPickerErrorGeneric
}

function totalLabel(page: ChatDirectoryPage, t: Dictionary): string {
  return `${t.chatPickerPage} ${page.page} ${t.chatPickerPageOf} ${page.totalPages} · ${t.chatPickerTotal} ${page.total} ${t.chatPickerTotalUnit}`
}

export function ChatPicker({
  botId,
  botName,
  target,
  selectedChatId,
  t,
  onClose,
  onSelect
}: ChatPickerProps) {
  const [query, setQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<ChatDirectoryPage | null>(null)
  const [status, setStatus] = useState<ListBotChatsResult['status']>('ok')
  const [loading, setLoading] = useState(true)
  const [reloadKey, setReloadKey] = useState(0)
  const requestSeq = useRef(0)

  // Debounce typing; every new query starts at page 1.
  useEffect(() => {
    const timer = setTimeout(() => {
      setAppliedQuery(query.trim())
      setPage(1)
    }, 250)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    const seq = ++requestSeq.current
    setLoading(true)
    void requestWorker('bots.listChats', {
      botId,
      ...(appliedQuery ? { query: appliedQuery } : {}),
      page,
      pageSize: PAGE_SIZE
    })
      .then((res) => {
        if (seq !== requestSeq.current) return
        setStatus(res.status)
        if (res.status === 'ok' && res.page) {
          setResult(res.page)
        } else {
          setResult(null)
        }
      })
      .catch(() => {
        if (seq !== requestSeq.current) return
        setStatus('error')
        setResult(null)
      })
      .finally(() => {
        if (seq === requestSeq.current) setLoading(false)
      })
    return () => {
      // A response from a previous bot/query must not overwrite fresh data.
      requestSeq.current += 1
    }
  }, [botId, appliedQuery, page, reloadKey])

  const showError = !loading && status !== 'ok'
  const pageData = result

  return (
    <Modal title={t.chatPickerTitle} onClose={onClose} testId="chat-picker" style={{ maxWidth: 560 }}>
      <div class="fab-card-header" style="align-items: flex-start;">
        <div class="fab-stack" style="gap: 4px; min-width: 0;">
          <h3 class="fab-card-title">{t.chatPickerTitle}</h3>
          <div class="fab-hint">
            {botName} · {t.chatPickerDesc}
          </div>
        </div>
        <button type="button" class="fab-btn fab-btn-sm" onClick={onClose} data-testid="chat-picker-close">
          {t.chatPickerClose}
        </button>
      </div>

      <div class="fab-field">
        <input
          class="fab-input"
          type="search"
          value={query}
          placeholder={t.chatPickerSearchPlaceholder}
          aria-label={t.chatPickerSearchPlaceholder}
          data-testid="chat-picker-search"
          onInput={(e) => setQuery(e.currentTarget.value)}
        />
      </div>

      {loading ? (
        <div class="fab-hint" data-testid="chat-picker-loading">{t.chatPickerLoading}</div>
      ) : showError ? (
        <div class="fab-stack" style="gap: 10px;" data-testid="chat-picker-error">
          <div class="fab-hint" role="alert">{errorMessage(status, t)}</div>
          <div>
            <button
              type="button"
              class="fab-btn fab-btn-sm"
              onClick={() => setReloadKey((value) => value + 1)}
              data-testid="chat-picker-retry"
            >
              {t.chatPickerRetry}
            </button>
          </div>
        </div>
      ) : !pageData || pageData.items.length === 0 ? (
        <div class="fab-hint" data-testid="chat-picker-empty">{t.chatPickerEmpty}</div>
      ) : (
        <div class="fab-stack" style="gap: 8px;" data-testid="chat-picker-list">
          {pageData.items.map((item) => {
            const selected = selectedChatId === item.chatId
            return (
              <button
                key={item.chatId}
                type="button"
                class={`fab-chat-choice${selected ? ' is-selected' : ''}`}
                data-testid="chat-picker-item"
                data-chat-id={item.chatId}
                onClick={() => onSelect(item.chatId)}
              >
                <span class="fab-chat-choice-main">
                  <span class="fab-chat-choice-title">
                    {item.name || t.chatPickerUnnamed}
                  </span>
                  <span class="fab-chat-choice-id">{item.chatId}</span>
                  {item.description && (
                    <span class="fab-chat-choice-desc">{item.description}</span>
                  )}
                  <span class="fab-chat-choice-badges">
                    {item.duplicateName && (
                      <span class="fab-badge fab-badge-warn">{t.chatPickerDuplicate}</span>
                    )}
                    {item.chatMode === 'topic' && (
                      <span class="fab-badge">{t.chatPickerTopic}</span>
                    )}
                    {item.external && <span class="fab-badge">{t.chatPickerExternal}</span>}
                  </span>
                </span>
                <span class="fab-btn fab-btn-sm fab-btn-primary">{t.chatPickerChoose}</span>
              </button>
            )
          })}
        </div>
      )}

      {!showError && pageData && pageData.total > 0 && (
        <div class="fab-row-between" style="gap: 8px; flex-wrap: wrap;">
          <span class="fab-hint" data-testid="chat-picker-page">{totalLabel(pageData, t)}</span>
          <div class="fab-scroll-row" style="gap: 6px;">
            <button
              type="button"
              class="fab-btn fab-btn-sm"
              disabled={pageData.page <= 1 || loading}
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              data-testid="chat-picker-prev"
            >
              {t.chatPickerPrev}
            </button>
            <button
              type="button"
              class="fab-btn fab-btn-sm"
              disabled={!pageData.hasMore || loading}
              onClick={() => setPage((value) => value + 1)}
              data-testid="chat-picker-next"
            >
              {t.chatPickerNext}
            </button>
          </div>
        </div>
      )}

      {pageData?.truncated && (
        <div class="fab-hint" data-testid="chat-picker-truncated">{t.chatPickerTruncated}</div>
      )}
      {target === 'allowChats' && (
        <div class="fab-hint" data-testid="chat-picker-scope-note">{t.chatPickerScopeNote}</div>
      )}
    </Modal>
  )
}
