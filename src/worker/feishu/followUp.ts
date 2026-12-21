import type * as Lark from '@larksuiteoapi/node-sdk'

/**
 * Strips any complete or in-progress `<followups>...</followups>` tag from streaming text
 * so raw tags never flash on screen while the AI is still typing.
 */
export function stripStreamingFollowUps(text: string): string {
  if (!text) return text
  return text
    .replace(/<followups>[\s\S]*?<\/followups>/gi, '')
    .replace(/<followups>[\s\S]*$/i, '')
    .trimEnd()
}

/**
 * Extracts concise AI-generated quick-reply suggestions from `<followups>A | B | C</followups>`
 * and returns the clean reply body without the tag.
 */
const GENERIC_FOLLOWUPS = new Set([
  '继续',
  '继续吧',
  '详细说说',
  '展开说说',
  '还有吗',
  '再试一次',
  '好的',
  '谢谢',
  '再来一次'
])

export function extractAiFollowUps(rawText: string): {
  cleanText: string
  suggestions: string[]
} {
  if (!rawText) return { cleanText: '', suggestions: [] }

  const suggestions: string[] = []
  const regex = /<followups>([\s\S]*?)<\/followups>/gi
  let match: RegExpExecArray | null
  while ((match = regex.exec(rawText)) !== null) {
    const inner = (match[1] || '').trim()
    if (!inner) continue
    for (const part of inner.split(/[|\n]+/)) {
      const item = part
        .replace(/^[-*•\d.)\s]+/, '')
        .replace(/^['"「『]|['"」』]$/g, '')
        .trim()
      if (
        item.length >= 2 &&
        item.length <= 16 &&
        !GENERIC_FOLLOWUPS.has(item) &&
        !suggestions.includes(item)
      ) {
        suggestions.push(item)
      }
    }
  }

  const cleanText = stripStreamingFollowUps(rawText).trim()
  return {
    cleanText,
    suggestions: suggestions.slice(0, 3)
  }
}

/**
 * Pushes Feishu native quick-reply bubbles beneath a bot reply in P2P chats.
 * Best-effort: silently ignores errors if client version / tenant / chat type rejects it.
 */
export async function pushFeishuFollowUps(
  client: Lark.Client,
  messageId: string | undefined,
  suggestions: string[]
): Promise<void> {
  if (!messageId || suggestions.length === 0) return
  const valid = suggestions
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s.length <= 32)
    .slice(0, 3)
  if (valid.length === 0) return

  try {
    await client.im.v1.message.pushFollowUp({
      path: { message_id: messageId },
      data: {
        follow_ups: valid.map((content) => ({ content }))
      }
    })
  } catch {
    // Non-fatal: pushFollowUp only applies to latest P2P message within 600s
  }
}
