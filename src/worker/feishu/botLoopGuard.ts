import type { ParsedFeishuMessage } from './messageParser'

const ACK_RE =
  /^(?:ok(?:ay)?|yes|yep|roger|copy|ack(?:nowledged)?|thanks?(?:\s+you)?|thx|收到|好的|好嘞|嗯+|哦+|噢+|了解|明白|知道了|已收到|已处理|谢谢|感谢)[\s!！.。~～]*$/i

interface PeerExchange {
  inboundIds: Set<string>
  outboundIds: Set<string>
  lastReplyAt: number
}

/**
 * Stops bot-to-bot ping-pong after one reply to a given inbound message.
 * Human senders never enter this guard.
 */
export class BotReplyLoopGuard {
  private readonly exchanges = new Map<string, PeerExchange>()
  private readonly outboundToPeer = new Map<string, string>()
  private readonly ttlMs: number
  private readonly maxPeers: number

  constructor(ttlMs = 10 * 60 * 1000, maxPeers = 500) {
    this.ttlMs = ttlMs
    this.maxPeers = maxPeers
  }

  shouldIgnore(botId: string, msg: ParsedFeishuMessage, now = Date.now()): boolean {
    if (msg.senderKind !== 'bot') return false
    this.prune(now)
    const peerKey = this.peerKey(botId, msg.chatId, msg.senderOpenId)
    const exchange = this.exchanges.get(peerKey)
    if (!exchange) return false

    if (exchange.inboundIds.has(msg.messageId)) return true

    const parent = msg.parentMessageId?.trim()
    const root = msg.rootMessageId?.trim()
    const thread = msg.threadId?.trim()
    if (parent && (exchange.outboundIds.has(parent) || exchange.inboundIds.has(parent))) {
      return true
    }
    if (root && exchange.inboundIds.has(root)) return true
    if (thread && (exchange.inboundIds.has(thread) || exchange.outboundIds.has(thread))) {
      return true
    }

    if (this.looksLikeAck(msg.cleanText) && now - exchange.lastReplyAt < this.ttlMs) {
      return true
    }
    return false
  }

  markAnswered(botId: string, msg: ParsedFeishuMessage, now = Date.now()): void {
    if (msg.senderKind !== 'bot' || !msg.senderOpenId) return
    this.prune(now)
    const peerKey = this.peerKey(botId, msg.chatId, msg.senderOpenId)
    const exchange = this.exchanges.get(peerKey) ?? {
      inboundIds: new Set<string>(),
      outboundIds: new Set<string>(),
      lastReplyAt: now
    }
    exchange.inboundIds.add(msg.messageId)
    if (msg.threadId) exchange.inboundIds.add(msg.threadId)
    if (msg.rootMessageId) exchange.inboundIds.add(msg.rootMessageId)
    exchange.lastReplyAt = now
    this.exchanges.set(peerKey, exchange)
    this.evictIfNeeded()
  }

  recordOutbound(botId: string, chatId: string, peerOpenId: string, messageId: string, now = Date.now()): void {
    const id = messageId.trim()
    if (!id || !peerOpenId) return
    this.prune(now)
    const peerKey = this.peerKey(botId, chatId, peerOpenId)
    const exchange = this.exchanges.get(peerKey)
    if (!exchange) return
    exchange.outboundIds.add(id)
    exchange.lastReplyAt = now
    this.outboundToPeer.set(`${botId}::${id}`, peerKey)
  }

  recordOutboundMessage(botId: string, messageId: string | undefined, now = Date.now()): void {
    const id = messageId?.trim()
    if (!id) return
    const peerKey = this.outboundToPeer.get(`${botId}::${id}`)
    if (peerKey) {
      const exchange = this.exchanges.get(peerKey)
      if (exchange) {
        exchange.outboundIds.add(id)
        exchange.lastReplyAt = now
      }
      return
    }
    // Reply IDs are attached to the most recently answered peer in this bot.
    let latestKey: string | undefined
    let latestAt = 0
    for (const [key, exchange] of this.exchanges) {
      if (!key.startsWith(`${botId}::`)) continue
      if (exchange.lastReplyAt >= latestAt) {
        latestAt = exchange.lastReplyAt
        latestKey = key
      }
    }
    if (!latestKey || now - latestAt > this.ttlMs) return
    const exchange = this.exchanges.get(latestKey)
    if (!exchange) return
    exchange.outboundIds.add(id)
    this.outboundToPeer.set(`${botId}::${id}`, latestKey)
  }

  looksLikeAck(text: string): boolean {
    const trimmed = text.replace(/@_user_\d+/g, '').replace(/@\S+/g, '').trim()
    if (!trimmed) return true
    if (trimmed.length > 24) return false
    return ACK_RE.test(trimmed)
  }

  private peerKey(botId: string, chatId: string, peerOpenId: string): string {
    return `${botId}::${chatId}::${peerOpenId}`
  }

  private prune(now: number): void {
    for (const [key, exchange] of this.exchanges) {
      if (now - exchange.lastReplyAt >= this.ttlMs) {
        this.exchanges.delete(key)
      }
    }
    for (const [outboundKey, peerKey] of this.outboundToPeer) {
      if (!this.exchanges.has(peerKey)) this.outboundToPeer.delete(outboundKey)
    }
  }

  private evictIfNeeded(): void {
    if (this.exchanges.size <= this.maxPeers) return
    const oldest = this.exchanges.keys().next().value
    if (oldest !== undefined) this.exchanges.delete(oldest)
  }
}

export function stripAtAllMentions(text: string): string {
  return text
    .replace(/@_all\b/gi, '')
    .replace(/@all\b/gi, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}
