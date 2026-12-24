import type { BotConfig } from '../../shared/types'
import type { ParsedFeishuMessage } from '../feishu/messageParser'

export interface RuleEvalResult {
  allowed: boolean
  reason?: string
}

export type BuiltinCommand =
  | { kind: 'new' }
  | { kind: 'stop' }
  | { kind: 'status' }
  | { kind: 'help' }

export function evaluateTriggerRules(
  bot: BotConfig,
  msg: Pick<ParsedFeishuMessage, 'senderOpenId' | 'chatId' | 'chatType' | 'mentionedBot' | 'mentionedAll' | 'senderKind'>
): RuleEvalResult {
  const { triggers } = bot
  const isBotSender = msg.senderKind === 'bot'

  if (msg.senderOpenId && triggers.denyUsers.includes(msg.senderOpenId)) {
    return { allowed: false, reason: 'sender_denied' }
  }
  if (triggers.denyChats.includes(msg.chatId)) {
    return { allowed: false, reason: 'chat_denied' }
  }

  if (triggers.whitelistOnly) {
    const chatAllowed = triggers.allowChats.includes(msg.chatId)
    if (isBotSender) {
      // Bot senders are admitted only because the group is already allowed.
      // Their open_id is never treated as a human allow-list or admin grant.
      if (!chatAllowed) {
        return { allowed: false, reason: 'not_in_whitelist' }
      }
    } else {
      const userAllowed =
        Boolean(msg.senderOpenId) &&
        (triggers.allowUsers.includes(msg.senderOpenId) ||
          triggers.adminUsers.includes(msg.senderOpenId))
      if (!userAllowed && !chatAllowed) {
        return { allowed: false, reason: 'not_in_whitelist' }
      }
    }
  }

  if (msg.chatType === 'p2p') {
    if (isBotSender) {
      return { allowed: false, reason: 'bot_p2p_ignored' }
    }
    if (!triggers.replyAllP2P) {
      return { allowed: false, reason: 'p2p_disabled' }
    }
  } else if (isBotSender) {
    // Owner rule: reply to another bot only when it @ this bot or @all.
    if (!msg.mentionedBot && !msg.mentionedAll) {
      return { allowed: false, reason: 'bot_mention_or_all_required' }
    }
  } else if (triggers.groupRequireMention && !msg.mentionedBot) {
    return { allowed: false, reason: 'group_mention_required' }
  }

  return { allowed: true }
}

export function isBotAdmin(
  bot: BotConfig,
  senderOpenId: string,
  senderKind?: ParsedFeishuMessage['senderKind']
): boolean {
  if (!senderOpenId || senderKind === 'bot') return false
  return bot.triggers.adminUsers.includes(senderOpenId)
}

export function parseBuiltinCommand(text: string): BuiltinCommand | null {
  const trimmed = text.trim()
  if (!trimmed.startsWith('/')) return null

  const cmd = trimmed.split(/\s+/)[0]?.toLowerCase()
  if (cmd === '/new') return { kind: 'new' }
  if (cmd === '/stop') return { kind: 'stop' }
  if (cmd === '/status') return { kind: 'status' }
  if (cmd === '/help') return { kind: 'help' }
  return null
}
