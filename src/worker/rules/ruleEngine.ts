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
  msg: Pick<ParsedFeishuMessage, 'senderOpenId' | 'chatId' | 'chatType' | 'mentionedBot'>
): RuleEvalResult {
  const { triggers } = bot

  if (msg.senderOpenId && triggers.denyUsers.includes(msg.senderOpenId)) {
    return { allowed: false, reason: 'sender_denied' }
  }
  if (triggers.denyChats.includes(msg.chatId)) {
    return { allowed: false, reason: 'chat_denied' }
  }

  if (triggers.whitelistOnly) {
    const userAllowed =
      Boolean(msg.senderOpenId) &&
      (triggers.allowUsers.includes(msg.senderOpenId) ||
        triggers.adminUsers.includes(msg.senderOpenId))
    const chatAllowed = triggers.allowChats.includes(msg.chatId)
    if (!userAllowed && !chatAllowed) {
      return { allowed: false, reason: 'not_in_whitelist' }
    }
  }

  if (msg.chatType === 'p2p') {
    if (!triggers.replyAllP2P) {
      return { allowed: false, reason: 'p2p_disabled' }
    }
  } else {
    if (triggers.groupRequireMention && !msg.mentionedBot) {
      return { allowed: false, reason: 'group_mention_required' }
    }
  }

  return { allowed: true }
}

export function isBotAdmin(bot: BotConfig, senderOpenId: string): boolean {
  if (!senderOpenId) return false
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
