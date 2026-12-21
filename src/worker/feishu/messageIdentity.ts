/** Sender and mention metadata supplied by the IM message APIs, not message text. */
export interface MessageSender {
  id?: string
  id_type?: string
  sender_type?: string
  sender_name?: string
  open_bot_id?: string
}

export interface MessageMention {
  key?: string
  id?: string
  id_type?: string
  name?: string
}

function displayName(value?: string): string {
  return value?.replace(/[\r\n\t]+/g, ' ').trim() || ''
}

export function describeSender(sender?: MessageSender): string {
  const role =
    sender?.sender_type === 'user'
      ? '用户'
      : sender?.sender_type === 'app'
        ? '机器人'
        : sender?.sender_type === 'anonymous'
          ? '匿名用户'
          : '未知发送者'
  const ids = []
  if (sender?.id) ids.push(`${sender.id_type || 'id'}=${sender.id}`)
  if (sender?.sender_type === 'app' && sender.open_bot_id && sender.open_bot_id !== sender.id) {
    ids.push(`open_bot_id=${sender.open_bot_id}`)
  }
  return [role, displayName(sender?.sender_name), ...ids].filter(Boolean).join(' ')
}

/** Post @ nodes may contain a mention key, an actual open_id, or just a display name. */
export function postMentionText(id: unknown, name: unknown, ownOpenId?: string): string {
  if (typeof id === 'string' && id.startsWith('@_user_')) return id
  if (ownOpenId && id === ownOpenId) return ''
  const label = typeof name === 'string' ? displayName(name) : ''
  if (typeof id === 'string' && id.startsWith('ou_')) return `@${label || '成员'}（open_id=${id}）`
  return `@${label || (typeof id === 'string' && id) || '成员'}`
}

/** Replace exact mention tokens in one pass (e.g. @_user_1 is not a prefix of @_user_10). */
export function renderMentionTokens(text: string, mentions?: MessageMention[], ownOpenId?: string): string {
  if (!mentions?.length) return text
  const byKey = new Map(mentions.map((m) => [m.key, m]))
  return text.replace(/@_user_\d+/g, (key) => {
    const m = byKey.get(key)
    if (!m) return key
    if (ownOpenId && m.id_type === 'open_id' && m.id === ownOpenId) return ''
    const id = m.id ? `${m.id_type || 'id'}=${m.id}` : ''
    return `@${displayName(m.name) || '成员'}${id ? `（${id}）` : ''}`
  })
}
