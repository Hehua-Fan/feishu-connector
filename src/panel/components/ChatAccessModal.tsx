import { useEffect, useMemo, useState } from 'preact/hooks'
import type { ChatDirectoryEntry, ListBotChatsResult } from '../../shared/types'
import type { Dictionary } from '../i18n'
import { requestWorker } from '../rpc'
import { PlusStrokeIcon, RefreshStrokeIcon, UsersStrokeIcon } from './Icons'
import { Modal } from './Modal'

type ListKind = 'allow' | 'deny'

interface ChatAccessModalProps {
  botId: string
  botName: string
  allowChats: string[]
  denyChats: string[]
  t: Dictionary
  onClose: () => void
  onSaved: (allow: string[], deny: string[], bot: import('../../shared/types').BotView) => Promise<void> | void
  notify: (msg: string) => void
}

function sameList(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i])
}

function errorMessage(status: ListBotChatsResult['status'], t: Dictionary): string {
  if (status === 'permission_denied') return t.chatPickerErrorPermission
  if (status === 'identity_unavailable') return t.chatPickerErrorIdentity
  return t.chatPickerErrorGeneric
}

function ChatAvatar({ avatarDataUri }: { avatarDataUri?: string }) {
  return avatarDataUri ? (
    <img src={avatarDataUri} alt="" class="fab-chat-access-avatar" />
  ) : (
    <span class="fab-chat-access-avatar-fallback" aria-hidden="true">
      <UsersStrokeIcon size={15} />
    </span>
  )
}

export function ChatAccessModal({
  botId,
  botName,
  allowChats,
  denyChats,
  t,
  onClose,
  onSaved,
  notify
}: ChatAccessModalProps) {
  const [tab, setTab] = useState<ListKind>(
    allowChats.length === 0 && denyChats.length > 0 ? 'deny' : 'allow'
  )
  const [allow, setAllow] = useState<string[]>(allowChats)
  const [deny, setDeny] = useState<string[]>(denyChats)
  const [botChats, setBotChats] = useState<ChatDirectoryEntry[]>([])
  const [status, setStatus] = useState<ListBotChatsResult['status']>('ok')
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [manualId, setManualId] = useState('')
  const [saving, setSaving] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    void requestWorker('bots.listChats', { botId, page: 1, pageSize: 50 })
      .then((res) => {
        if (!active) return
        setStatus(res.status)
        setBotChats(res.status === 'ok' && res.page ? res.page.items : [])
      })
      .catch(() => {
        if (!active) return
        setStatus('error')
        setBotChats([])
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [botId, reloadKey])

  const chatMap = useMemo(() => {
    const map = new Map<string, ChatDirectoryEntry>()
    for (const c of botChats) map.set(c.chatId, c)
    return map
  }, [botChats])

  const current = tab === 'allow' ? allow : deny
  const other = tab === 'allow' ? deny : allow
  const setCurrent = tab === 'allow' ? setAllow : setDeny
  const setOther = tab === 'allow' ? setDeny : setAllow
  const dirty = !sameList(allow, allowChats) || !sameList(deny, denyChats)

  const candidates = useMemo(() => {
    const q = query.trim().toLowerCase()
    return botChats.filter(
      (c) =>
        !current.includes(c.chatId) &&
        (!q || c.name.toLowerCase().includes(q) || c.chatId.toLowerCase().includes(q))
    )
  }, [botChats, current, query])

  function addChat(chatId: string) {
    if (current.includes(chatId)) return
    if (other.includes(chatId)) {
      setOther((list) => list.filter((id) => id !== chatId))
    }
    setCurrent((list) => [...list, chatId])
  }

  function removeChat(chatId: string) {
    setCurrent((list) => list.filter((id) => id !== chatId))
  }

  function addManual() {
    const id = manualId.trim()
    if (!/^oc_[A-Za-z0-9]+$/.test(id)) {
      notify(t.groupListInvalidId)
      return
    }
    addChat(id)
    setManualId('')
  }

  async function handleSave() {
    setSaving(true)
    try {
      const { bot } = await requestWorker('bots.update', {
        id: botId,
        triggers: { allowChats: allow, denyChats: deny }
      })
      await onSaved(allow, deny, bot)
      notify(t.savedToast)
      onClose()
    } catch (err) {
      notify(err instanceof Error ? err.message : String(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={t.groupListTitle} onClose={onClose} testId="chat-access-modal" style={{ maxWidth: 580 }}>
      <div class="fab-card-header" style="align-items: flex-start;">
        <div class="fab-stack" style="gap: 4px; min-width: 0;">
          <h3 class="fab-card-title" style="display: inline-flex; align-items: center; gap: 6px;">
            <UsersStrokeIcon size={15} />
            {t.groupListTitle}
          </h3>
          <div class="fab-hint">
            {botName} · {t.groupListDesc}
          </div>
        </div>
        <button type="button" class="fab-btn fab-btn-sm" onClick={onClose}>
          {t.chatPickerClose}
        </button>
      </div>

      <div class="fab-session-target-actions">
        <button
          type="button"
          class={`fab-btn fab-btn-sm ${tab === 'allow' ? 'fab-btn-primary' : ''}`}
          onClick={() => setTab('allow')}
        >
          {t.groupListAllowTab} ({allow.length})
        </button>
        <button
          type="button"
          class={`fab-btn fab-btn-sm ${tab === 'deny' ? 'fab-btn-primary' : ''}`}
          onClick={() => setTab('deny')}
        >
          {t.groupListDenyTab} ({deny.length})
        </button>
      </div>

      <div class="fab-stack" style="gap: 8px;">
        <div class="fab-label">
          {tab === 'allow' ? t.groupListCurrentAllow : t.groupListCurrentDeny}
        </div>
        {current.length === 0 ? (
          <div class="fab-session-target-empty">{t.groupListEmpty}</div>
        ) : (
          <div class="fab-chat-access-list">
            {current.map((chatId) => {
              const info = chatMap.get(chatId)
              return (
                <div key={chatId} class="fab-chat-access-row">
                  <ChatAvatar avatarDataUri={info?.avatarDataUri} />
                  <div class="fab-chat-access-info">
                    <div class="fab-chat-access-name">
                      {info?.name || (loading ? t.chatPickerLoading : chatId)}
                    </div>
                    <div class="fab-chat-access-id">{chatId}</div>
                  </div>
                  <button
                    type="button"
                    class="fab-btn fab-btn-sm"
                    onClick={() => removeChat(chatId)}
                  >
                    {t.groupListRemove}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div class="fab-row-between" style="gap: 8px;">
        <input
          class="fab-input"
          style="flex: 1;"
          value={manualId}
          placeholder={t.groupListManualPlaceholder}
          onInput={(e) => setManualId(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addManual()
            }
          }}
        />
        <button type="button" class="fab-btn fab-btn-sm" onClick={addManual}>
          <PlusStrokeIcon size={13} />
          {t.groupListManualAdd}
        </button>
      </div>

      <div class="fab-stack" style="gap: 8px;">
        <div class="fab-row-between">
          <span class="fab-label">{t.groupListBotChats}</span>
          <button
            type="button"
            class="fab-btn fab-btn-sm"
            disabled={loading}
            onClick={() => setReloadKey((k) => k + 1)}
          >
            <RefreshStrokeIcon size={13} />
            {t.groupListRefresh}
          </button>
        </div>
        <input
          class="fab-input"
          type="search"
          value={query}
          placeholder={t.chatPickerSearchPlaceholder}
          onInput={(e) => setQuery(e.currentTarget.value)}
        />
        {loading ? (
          <div class="fab-hint">{t.chatPickerLoading}</div>
        ) : status !== 'ok' ? (
          <div class="fab-alert fab-alert-warn">{errorMessage(status, t)}</div>
        ) : candidates.length === 0 ? (
          <div class="fab-hint">{t.groupListNoCandidates}</div>
        ) : (
          <div class="fab-chat-access-list">
            {candidates.map((c) => {
              const inOther = other.includes(c.chatId)
              return (
                <div key={c.chatId} class="fab-chat-access-row">
                  <ChatAvatar avatarDataUri={c.avatarDataUri} />
                  <div class="fab-chat-access-info">
                    <div class="fab-chat-access-name">{c.name || c.chatId}</div>
                    <div class="fab-chat-access-id">
                      {c.chatId}
                      {inOther ? ` · ${tab === 'allow' ? t.groupListInDeny : t.groupListInAllow}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    class="fab-btn fab-btn-sm"
                    onClick={() => addChat(c.chatId)}
                  >
                    {t.groupListAdd}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div class="fab-row-between" style="justify-content: flex-end; gap: 8px;">
        <button type="button" class="fab-btn fab-btn-sm" onClick={onClose}>
          {t.cancel}
        </button>
        <button
          type="button"
          class="fab-btn fab-btn-primary fab-btn-sm"
          disabled={!dirty || saving}
          onClick={() => void handleSave()}
        >
          {saving ? t.saving : t.save}
        </button>
      </div>
    </Modal>
  )
}
