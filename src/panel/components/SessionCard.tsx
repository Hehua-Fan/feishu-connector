import { useEffect, useState } from 'preact/hooks'
import type { BotView, FeishuChatType, SessionRecord } from '../../shared/types'
import type { Dictionary } from '../i18n'
import { requestWorker } from '../rpc'
import { GroupMessageComposer } from './GroupMessageComposer'
import { SendStrokeIcon } from './Icons'
import { SessionTarget } from './SessionTarget'

export function chatTypeLabel(chatType: FeishuChatType, t: Dictionary): string {
  switch (chatType) {
    case 'topic':
      return t.chatTypeTopic
    case 'group':
      return t.chatTypeGroup
    default:
      return t.chatTypeP2P
  }
}

function sessionPrimaryTitle(sess: SessionRecord): string {
  if (sess.chatType === 'topic') {
    if (sess.threadId) return sess.threadId
    const parts = sess.sessionKey.split(':')
    return parts[2] || sess.sessionKey
  }
  return sess.senderOpenId || sess.chatId || sess.sessionKey
}

function truncatePreview(text: string, maxLen = 140): string {
  const normalized = text.replace(/\s+/g, ' ').trim()
  if (normalized.length <= maxLen) return normalized
  return `${normalized.slice(0, maxLen)}…`
}

export function SessionCard({ session: sess, bot, t, notify, onClear }: {
  session: SessionRecord
  bot: BotView
  t: Dictionary
  notify: (message: string) => void
  onClear: () => void
}) {
  const isGroup = sess.chatType === 'group'
  const isTopic = sess.chatType === 'topic'
  const hasGroup = (isGroup || isTopic) && Boolean(sess.chatId)
  const canSendMessage = Boolean(sess.chatId)
  const [groupName, setGroupName] = useState<string | null>(null)
  const [composerOpen, setComposerOpen] = useState(false)
  const [sentTo, setSentTo] = useState('')

  useEffect(() => {
    if (!hasGroup) return
    let current = true
    void requestWorker('sessions.groupName', { botId: sess.botId, sessionKey: sess.sessionKey })
      .then(({ name }) => { if (current) setGroupName(name) })
      .catch(() => { if (current) setGroupName(null) })
    return () => { current = false }
  }, [hasGroup, sess.botId, sess.sessionKey, bot.config.appId, bot.config.domain, bot.runtime.connectedAt])

  const primaryLabel = isGroup
    ? groupName || t.groupNameUnavailable
    : isTopic && groupName
      ? `${groupName} · ${sessionPrimaryTitle(sess)}`
      : sessionPrimaryTitle(sess)
  const primaryTitle = isGroup
    ? groupName || sess.chatId
    : isTopic && groupName
      ? `${groupName} (${sess.chatId}) · ${sess.sessionKey}`
      : sess.sessionKey
  const recentTurns = sess.turns.slice(-2)
  const hasMoreTurns = sess.turns.length > recentTurns.length

  return (
    <div class="fab-session-card">
      <div class="fab-row-between">
        <div class="fab-scroll-row" style="min-width: 0;">
          <span class="fab-badge">
            {chatTypeLabel(sess.chatType, t)}
          </span>
          <strong class={hasGroup ? 'fab-group-name' : 'fab-session-id'} title={primaryTitle}>
            {primaryLabel}
          </strong>
          <span class="fab-badge">
            {Math.floor(sess.turns.length / 2)} {t.turnsCount}
          </span>
          {sess.paused && (
            <span class="fab-badge fab-badge-danger">{t.sessionPaused}</span>
          )}
          {sess.orcaSessionId && (
            <span class="fab-badge">
              Orca: {sess.orcaSessionId.slice(0, 8)}
            </span>
          )}
          {sess.agentIdOverride && (
            <span class="fab-badge">
              {t.sessionAgentOverride}: {sess.agentIdOverride}
            </span>
          )}
          {sess.modelOverride && (
            <span class="fab-badge">
              Model: {sess.modelOverride}
            </span>
          )}
        </div>
        <button
          type="button"
          class="fab-btn fab-btn-sm"
          onClick={onClear}
        >
          {t.clearSession}
        </button>
      </div>
      {isGroup && <div class="fab-group-id">ID: {sess.chatId}</div>}
      {recentTurns.length > 0 && (
        <div class="fab-session-messages">
          {recentTurns.map((turn, idx) => (
            <div key={`${turn.timestamp}-${idx}`} class="fab-session-msg">
              <span class={`fab-session-msg-role fab-session-msg-role-${turn.role}`}>
                {turn.role === 'user' ? '用户' : '回复'}
              </span>
              <span class="fab-session-msg-text" title={turn.content}>
                {truncatePreview(turn.content)}
              </span>
            </div>
          ))}
          {hasMoreTurns && (
            <details class="fab-session-more">
              <summary class="fab-session-more-summary">
                查看全部 {sess.turns.length} 条消息
              </summary>
              <div class="fab-session-messages fab-session-messages-all">
                {sess.turns.map((turn, idx) => (
                  <div key={`all-${turn.timestamp}-${idx}`} class="fab-session-msg">
                    <span class={`fab-session-msg-role fab-session-msg-role-${turn.role}`}>
                      {turn.role === 'user' ? '用户' : '回复'}
                    </span>
                    <span class="fab-session-msg-text">
                      {truncatePreview(turn.content, 400)}
                    </span>
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      )}
      <SessionTarget
        botId={sess.botId}
        sessionKey={sess.sessionKey}
        t={t}
        notify={notify}
        extraActions={canSendMessage && !composerOpen ? (
          <>
            <button
              type="button"
              class="fab-btn fab-btn-sm"
              disabled={!bot.config.enabled}
              onClick={() => {
                setSentTo('')
                setComposerOpen(true)
              }}
            >
              <SendStrokeIcon size={13} />
              {hasGroup ? t.sendToGroup : t.sendToUser}
            </button>
            {sentTo && (
              <span class="fab-hint" role="status">{t.groupMessageSent} {sentTo}</span>
            )}
          </>
        ) : undefined}
      />
      {canSendMessage && (
        <GroupMessageComposer
          session={sess}
          enabled={bot.config.enabled}
          target={hasGroup ? groupName || sess.chatId : sessionPrimaryTitle(sess)}
          sendLabel={hasGroup ? t.sendToGroup : t.sendToUser}
          open={composerOpen}
          onClose={() => setComposerOpen(false)}
          onSent={setSentTo}
          t={t}
        />
      )}
      <div class="fab-session-meta">
        {isTopic && sess.chatId && (
          <span>
            {t.sessionFromGroup}: {groupName ? `${groupName} (${sess.chatId})` : sess.chatId} ·{' '}
          </span>
        )}
        <span>
          {t.lastActive}: {new Date(sess.updatedAt).toLocaleString()}
        </span>
      </div>
    </div>
  )
}
