/**
 * Narrow, opt-in ingress for notifications posted by one trusted bot into one
 * designated group.
 *
 * This path is intentionally separate from the normal user message path:
 * - the normal receive path accepts `sender_type` `user`, and also `app`/`bot`
 *   in allowed group chats, while keeping every existing human whitelist /
 *   admin / mention rule (`messageParser.ts`);
 * - this path is disabled by default and only accepts the documented
 *   application sender types (`app` / `bot`, exact match) that also match one
 *   configured group, carry a platform-provided structured @mention of this
 *   bot, and point at exactly one explicit pull-request URL.
 *
 * Identity is never derived from a display name, body "@" text, or anything a
 * card claims about itself. Any missing proof fails closed.
 *
 * Enforcement, not prompts: `safetyMode: "read-only"` and the panel checkbox are
 * only instructions. This module deliberately offers no dispatch path at all: a
 * verified notification is only recorded and diagnosed. The bridge never
 * launches an agent, posts a comment, approves, merges or pushes code.
 */
import {
  DEFAULT_TRUSTED_NOTIFICATION_CONFIG,
  type FeishuChatType,
  type TrustedNotificationConfig,
  type TrustedNotificationScope,
  type VerifiedSenderSuggestion
} from '../../shared/types'
import { isAllowedSender, normalizeAllowedSenders, resolveTrustedChatIds } from '../../shared/trustedSenders'
import { extractInteractiveCardText, MAX_DIRECT_CARD_TEXT_CHARS } from './cardText'
import { MessageDeduper } from './dedupe'
import { parseContentPayload, type RawFeishuMessageEvent } from './messageParser'

export { DEFAULT_TRUSTED_NOTIFICATION_CONFIG }
export type { TrustedNotificationConfig, TrustedNotificationScope }

export type TrustedSenderType = 'user' | 'app' | 'other'

/**
 * Sender types that Feishu documents for an application/bot message.
 *
 * Evidence (checked against the published schema, not guessed):
 * - `im.message.receive_v1` event docs describe `sender_type` as "user" or
 *   "bot" (https://open.feishu.cn/document/server-docs/im-v1/message/events/receive).
 * - The message-list API docs document "user" | "app" | "anonymous" | "unknown"
 *   (https://open.feishu.cn/document/server-docs/im-v1/message/list).
 *
 * Both `app` and `bot` are therefore accepted as the same *application* sender,
 * by exact match only. `anonymous`, `unknown`, `system` and every other value
 * stay rejected; no non-user type is ever admitted without an exact entry here.
 */
export const TRUSTED_APP_SENDER_TYPES: ReadonlySet<string> = new Set(['app', 'bot'])

export type TrustedNotificationReason =
  | 'trusted_disabled'
  | 'not_configured'
  | 'scope_invalid'
  | 'bot_identity_unavailable'
  | 'unsupported_sender_type'
  | 'malformed_event'
  | 'untrusted_chat'
  | 'chat_unset'
  | 'chat_mismatch'
  | 'sender_identity_missing'
  | 'self_message'
  | 'untrusted_sender_bot'
  | 'tenant_mismatch'
  | 'mention_missing'
  | 'pr_missing'
  | 'pr_ambiguous'

/**
 * Privacy-safe facts about one inbound event. Contains no body, raw event,
 * message id, chat id, open id, tenant key or secret; only enums, booleans and
 * a redacted sender-type token so an operator can tell whether an event arrived
 * and why it was rejected.
 */
export interface TrustedDiagnostic {
  arrival: true
  senderType: TrustedSenderType
  /**
   * Raw `sender_type` reduced to `[a-z0-9_-]`, at most 16 characters. Values
   * that do not fit become `invalid` (never truncated, so a partial id cannot
   * leak); a missing value becomes `none`. This is what tells the operator the
   * real wire value without logging any id or body.
   */
  senderTypeToken: string
  /**
   * Event `message_type` reduced the same way to `[a-z0-9_-]` (at most 32
   * characters), so a card (`interactive`) can be told apart from text without
   * logging content, a message id or any other identifier. Missing -> `none`;
   * anything outside the allow-list -> `invalid`.
   */
  msgType: string
  chatType: string
  scope: 'chat' | 'any_group' | 'unconfigured'
  chatMatch: boolean
  senderMatch: boolean
  mentionMatch: boolean
  prFound: boolean
  reason: TrustedNotificationReason | 'accepted' | 'not_applicable'
}

export interface TrustedReviewRequest {
  messageId: string
  chatId: string
  chatType: FeishuChatType
  threadId?: string
  senderBotOpenId: string
  /** Scope that authorised this request; `chat` unless explicitly broadened. */
  scope?: TrustedNotificationScope
  /** Tenant proven by the event; only then may the sender be reused as a hint. */
  tenantKey?: string
  /** Validated canonical GitHub pull-request URL; the only data the request carries. */
  prUrl: string
}

export type TrustedNotificationDecision =
  | { kind: 'not-applicable'; diagnostic: TrustedDiagnostic }
  | { kind: 'rejected'; reason: TrustedNotificationReason; diagnostic: TrustedDiagnostic }
  | { kind: 'accepted'; request: TrustedReviewRequest; diagnostic: TrustedDiagnostic }

const CANDIDATE_URL_RE = /https?:\/\/[^\s<>"'`]+/gi
/**
 * GitHub PR link, including the sub-resources that belong to the same PR:
 * `/files`, `/commits`, `/checks`, `?query`, `#fragment`, and the `.diff` /
 * `.patch` suffixes. All of them normalize to `.../pull/<n>`, so a card with a
 * "view PR" link plus a "download .diff" button still names exactly one PR,
 * while a `.diff` link to a *different* number is still a second PR.
 */
const PR_URL_RE =
  /^https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)\/pull\/([1-9][0-9]*)(?:\.(?:diff|patch))?(?:[/?#].*)?$/

function trimUrlToken(token: string): string {
  // Visible text often puts a URL next to punctuation, e.g. "(https://…/pull/1)".
  return token.replace(/[),.;!?\]}:'"]+$/g, '')
}

/** Returns the canonical PR URL, or null when the string is not one. */
function normalizePrUrl(value: string): string | null {
  const match = value.match(PR_URL_RE)
  if (!match) return null
  const owner = match[1]
  const repo = match[2]
  const number = match[3]
  if (!owner || !repo || !number || owner === '.' || owner === '..' || repo === '.' || repo === '..') {
    return null
  }
  return `https://github.com/${owner}/${repo}/pull/${number}`
}

/** True only for the exact canonical form this module hands to any executor. */
export function isCanonicalPrUrl(value: string): boolean {
  return typeof value === 'string' && normalizePrUrl(value) === value
}

/**
 * Collects only visible text and visible HTTP(S) links. Callback payloads,
 * form values, hidden template data and credentials are never inspected
 * (`extractInteractiveCardText` guarantees this for cards).
 */
function collectCandidateUrls(messageType: string, contentJson: string): string[] {
  const content = contentJson?.trim()
  if (!content) return []
  const candidates: string[] = []
  const urlRe = () => new RegExp(CANDIDATE_URL_RE.source, CANDIDATE_URL_RE.flags)

  if (messageType === 'interactive') {
    const card = extractInteractiveCardText(content, { maxChars: MAX_DIRECT_CARD_TEXT_CHARS })
    for (const button of card.buttons) {
      if (button.url) candidates.push(button.url)
    }
    for (const match of card.text.matchAll(urlRe())) candidates.push(match[0])
    return candidates
  }

  // Only plain text and rich-text posts expose stable visible text. Other
  // types (image/file/audio/sticker/...) cannot prove a PR reference.
  if (messageType !== 'text' && messageType !== 'post') return []
  const { text } = parseContentPayload(messageType, content)
  for (const match of text.matchAll(urlRe())) candidates.push(match[0])
  return candidates
}

export interface ExplicitPrResult {
  prUrl?: string
  reason?: 'pr_missing' | 'pr_ambiguous'
}

/** Requires exactly one distinct PR URL among the visible links/text. */
export function extractExplicitPrUrl(messageType: string, contentJson: string): ExplicitPrResult {
  const found = new Set<string>()
  for (const candidate of collectCandidateUrls(messageType, contentJson)) {
    const normalized = normalizePrUrl(trimUrlToken(candidate))
    if (normalized) found.add(normalized)
  }
  if (found.size === 0) return { reason: 'pr_missing' }
  if (found.size > 1) return { reason: 'pr_ambiguous' }
  return { prUrl: Array.from(found)[0] }
}

/**
 * Resolves the configured scope without ever widening an old config.
 * A missing scope means the original single-group behaviour (`chat`); only the
 * literal value `anyGroup` opts into the broader rule, and anything else is
 * rejected instead of guessed.
 */
export function resolveTrustedNotificationScope(
  config: TrustedNotificationConfig | undefined
): TrustedNotificationScope | 'invalid' {
  if (!config) return 'chat'
  if (config.scope === undefined || config.scope === null) return 'chat'
  if (config.scope === 'chat' || config.scope === 'anyGroup') return config.scope
  return 'invalid'
}

const SENDER_TYPE_TOKEN_RE = /^[a-z0-9_-]{1,16}$/
const MESSAGE_TYPE_TOKEN_RE = /^[a-z0-9_-]{1,32}$/

/**
 * Reduces the raw wire `sender_type` to a bounded, id-safe token. Only
 * `[a-z0-9_-]` is kept; anything longer than 16 characters or containing any
 * other character becomes `invalid` instead of being truncated, so a longer id
 * or an injected log line can never be echoed. No body/id/tenant data is read.
 */
export function redactSenderTypeToken(raw: string | undefined): string {
  const token = (raw ?? '').trim().toLowerCase()
  if (!token) return 'none'
  return SENDER_TYPE_TOKEN_RE.test(token) ? token : 'invalid'
}

/**
 * Reduces the event `message_type` to an enum-like token for the diagnostic.
 * Same rule as `redactSenderTypeToken`: allow-list only, never truncated, so no
 * content or id can leak. A longer value or any other character -> `invalid`.
 */
export function redactMessageTypeToken(raw: string | undefined): string {
  const token = (raw ?? '').trim().toLowerCase()
  if (!token) return 'none'
  return MESSAGE_TYPE_TOKEN_RE.test(token) ? token : 'invalid'
}

/** Exact mapping; see `TRUSTED_APP_SENDER_TYPES` for the documented values. */
export function normalizeTrustedSenderType(raw: string | undefined): TrustedSenderType {
  const value = (raw ?? '').trim().toLowerCase()
  if (value === 'user') return 'user'
  if (TRUSTED_APP_SENDER_TYPES.has(value)) return 'app'
  return 'other'
}

function emptyDiagnostic(
  senderType: TrustedSenderType,
  senderTypeToken: string,
  msgType: string,
  chatType: string,
  scope: TrustedDiagnostic['scope'],
  chatMatch: boolean,
  senderMatch: boolean,
  mentionMatch: boolean,
  reason: TrustedDiagnostic['reason']
): TrustedDiagnostic {
  return {
    arrival: true,
    senderType,
    senderTypeToken,
    msgType,
    chatType: chatType || 'unknown',
    scope,
    chatMatch,
    senderMatch,
    mentionMatch,
    prFound: false,
    reason
  }
}

/**
 * Fail-closed gate for trusted bot notifications. Pure function so synthetic
 * events can verify every branch without touching Feishu.
 */
export function evaluateTrustedNotification(
  config: TrustedNotificationConfig | undefined,
  event: RawFeishuMessageEvent | undefined,
  ownBotOpenId: string | undefined,
  /**
   * Dedicated trusted application-sender open IDs supplied by the plugin.
   * Only the event's exact, structured app `sender_id.open_id` is compared.
   */
  allowedSenderOpenIds: readonly string[] = [],
  /**
   * Dedicated trusted notification group IDs supplied by the plugin. A
   * legacy `chatId` pin still wins during compatibility evaluation.
   */
  allowChats: readonly string[] = []
): TrustedNotificationDecision {
  const senderTypeRaw = event?.sender?.sender_type ?? ''
  const senderType = normalizeTrustedSenderType(senderTypeRaw)
  const senderTypeToken = redactSenderTypeToken(senderTypeRaw)
  const messageTypeRaw = event?.message?.message_type ?? ''
  const msgType = redactMessageTypeToken(messageTypeRaw)
  const chatTypeRaw = event?.message?.chat_type?.trim() ?? ''
  const chatId = event?.message?.chat_id?.trim() ?? ''
  const messageId = event?.message?.message_id?.trim() ?? ''
  const senderOpenId = event?.sender?.sender_id?.open_id?.trim() ?? ''
  const ownId = ownBotOpenId?.trim() ?? ''
  const allowedSenders = normalizeAllowedSenders(allowedSenderOpenIds)
  const resolvedScope = resolveTrustedNotificationScope(config)
  const scope: TrustedDiagnostic['scope'] =
    !config || resolvedScope === 'invalid'
      ? 'unconfigured'
      : resolvedScope === 'anyGroup'
        ? 'any_group'
        : 'chat'
  const trustedChatIds = resolveTrustedChatIds(config, allowChats)
  const mentions = event?.message?.mentions ?? []
  const mentionMatch =
    Boolean(ownId) && mentions.some((mention) => mention?.id?.open_id?.trim() === ownId)
  const chatMatch =
    resolvedScope === 'anyGroup'
      ? true
      : Boolean(chatId) && trustedChatIds.includes(chatId)
  const senderMatch = isAllowedSender(allowedSenders, senderOpenId)

  const diagnostic = (reason: TrustedDiagnostic['reason']): TrustedDiagnostic =>
    emptyDiagnostic(
      senderType,
      senderTypeToken,
      msgType,
      chatTypeRaw,
      scope,
      chatMatch,
      senderMatch,
      mentionMatch,
      reason
    )

  // A user message belongs to the normal path; never hijack it here.
  if (senderType === 'user') {
    return { kind: 'not-applicable', diagnostic: diagnostic('not_applicable') }
  }
  if (senderType !== 'app') {
    return {
      kind: 'rejected',
      reason: 'unsupported_sender_type',
      diagnostic: diagnostic('unsupported_sender_type')
    }
  }
  if (!config?.enabled) {
    return { kind: 'rejected', reason: 'trusted_disabled', diagnostic: diagnostic('trusted_disabled') }
  }
  if (resolvedScope === 'invalid') {
    return { kind: 'rejected', reason: 'scope_invalid', diagnostic: diagnostic('scope_invalid') }
  }
  // The single allowed-sender list is mandatory: an empty list never allows
  // anything.
  if (allowedSenders.length === 0) {
    return { kind: 'rejected', reason: 'not_configured', diagnostic: diagnostic('not_configured') }
  }
  // `chat` scope needs at least one group. An empty merged list is never
  // promoted into the broader scope; the operator must choose `anyGroup`.
  if (resolvedScope === 'chat' && trustedChatIds.length === 0) {
    return { kind: 'rejected', reason: 'chat_unset', diagnostic: diagnostic('chat_unset') }
  }
  if (!ownId) {
    return {
      kind: 'rejected',
      reason: 'bot_identity_unavailable',
      diagnostic: diagnostic('bot_identity_unavailable')
    }
  }
  if (!messageId || !chatId || !chatTypeRaw) {
    return { kind: 'rejected', reason: 'malformed_event', diagnostic: diagnostic('malformed_event') }
  }
  if (chatTypeRaw !== 'group' && chatTypeRaw !== 'topic' && chatTypeRaw !== 'topic_group') {
    return { kind: 'rejected', reason: 'untrusted_chat', diagnostic: diagnostic('untrusted_chat') }
  }
  if (resolvedScope === 'chat' && !chatMatch) {
    return { kind: 'rejected', reason: 'chat_mismatch', diagnostic: diagnostic('chat_mismatch') }
  }
  if (!senderOpenId) {
    return {
      kind: 'rejected',
      reason: 'sender_identity_missing',
      diagnostic: diagnostic('sender_identity_missing')
    }
  }
  // Never accept this bot's own output; prevents a reply loop.
  if (senderOpenId === ownId) {
    return { kind: 'rejected', reason: 'self_message', diagnostic: diagnostic('self_message') }
  }
  if (!senderMatch) {
    return {
      kind: 'rejected',
      reason: 'untrusted_sender_bot',
      diagnostic: diagnostic('untrusted_sender_bot')
    }
  }
  const eventTenant = event?.tenant_key?.trim() ?? ''
  const senderTenant = event?.sender?.tenant_key?.trim() ?? ''
  if (eventTenant && senderTenant && eventTenant !== senderTenant) {
    return { kind: 'rejected', reason: 'tenant_mismatch', diagnostic: diagnostic('tenant_mismatch') }
  }
  if (!mentionMatch) {
    return { kind: 'rejected', reason: 'mention_missing', diagnostic: diagnostic('mention_missing') }
  }

  const pr = extractExplicitPrUrl(
    event?.message?.message_type ?? 'text',
    event?.message?.content ?? ''
  )
  if (!pr.prUrl) {
    const reason = pr.reason ?? 'pr_missing'
    return { kind: 'rejected', reason, diagnostic: diagnostic(reason) }
  }

  const rootMessageId = event?.message?.root_id?.trim() ?? ''
  const rawThreadId =
    event?.message?.thread_id?.trim() ||
    (chatTypeRaw === 'topic' || chatTypeRaw === 'topic_group'
      ? rootMessageId || messageId
      : '')
  const threadId = rawThreadId || undefined
  const chatType: FeishuChatType = threadId ? 'topic' : 'group'

  return {
    kind: 'accepted',
    diagnostic: { ...diagnostic('accepted'), prFound: true },
    request: {
      messageId,
      chatId,
      chatType,
      ...(threadId ? { threadId } : {}),
      senderBotOpenId: senderOpenId,
      scope: resolvedScope,
      ...(eventTenant || senderTenant ? { tenantKey: eventTenant || senderTenant } : {}),
      prUrl: pr.prUrl
    }
  }
}

export interface TrustedCardFetchDeps {
  /**
   * Reads the original card JSON of the *same* message. Implementations must
   * verify the returned item has the same `message_id` and `chat_id`, is not
   * deleted and still `interactive`; anything else must yield `undefined`.
   */
  fetchCardContent?: (chatId: string, messageId: string) => Promise<string | undefined>
}

/**
 * Async sibling of `evaluateTrustedNotification` that adds exactly one step for
 * trusted interactive-card notifications: when the event's own content yields
 * no PR at all (`pr_missing`), read the original card JSON through the Feishu
 * client and re-run the *same* shared parser and unique-PR normalization.
 *
 * Scope of the fallback is deliberately narrow:
 * - only `message_type === 'interactive'`; every other type is decided by the
 *   pure evaluator and never triggers an extra API call;
 * - only for `pr_missing`; an already-ambiguous event stays rejected because
 *   the raw card could only add more links, never less (no guessing);
 * - the fetched content is fed back into the unchanged gate, so sender, chat,
 *   tenant, mention, self-message and whitelist proofs are recomputed from the
 *   event, never from the card;
 * - a fetch that fails, is missing, points at another chat/message or is
 *   deleted leaves the original `pr_missing` rejection untouched.
 *
 * The card content is treated as data only: it is parsed for visible text and
 * visible button URLs by the same shared extractor, never as instructions,
 * authorization, callback values, form values or hidden template data.
 */
export async function evaluateTrustedNotificationWithCardContent(
  config: TrustedNotificationConfig | undefined,
  event: RawFeishuMessageEvent | undefined,
  ownBotOpenId: string | undefined,
  allowedSenderOpenIds: readonly string[] = [],
  allowChats: readonly string[] = [],
  deps: TrustedCardFetchDeps = {}
): Promise<TrustedNotificationDecision> {
  const decision = evaluateTrustedNotification(
    config,
    event,
    ownBotOpenId,
    allowedSenderOpenIds,
    allowChats
  )
  if (decision.kind !== 'rejected' || decision.reason !== 'pr_missing') return decision
  if ((event?.message?.message_type ?? '').trim() !== 'interactive') return decision

  const chatId = event?.message?.chat_id?.trim() ?? ''
  const messageId = event?.message?.message_id?.trim() ?? ''
  if (!chatId || !messageId || !deps.fetchCardContent) return decision

  let content: string | undefined
  try {
    content = await deps.fetchCardContent(chatId, messageId)
  } catch {
    return decision
  }
  if (!content || !content.trim()) return decision
  if (content === event?.message?.content) return decision

  // Re-run the same gate with only `message.content` replaced. Every other
  // field (sender, chat, tenant, mentions, ids), and therefore every identity
  // proof, is exactly the event's own.
  return evaluateTrustedNotification(
    config,
    { ...event, message: { ...event?.message, content } },
    ownBotOpenId,
    allowedSenderOpenIds,
    allowChats
  )
}

/** One-line, privacy-safe diagnostic. Never includes ids, body or secrets. */
export function formatTrustedDiagnostic(diagnostic: TrustedDiagnostic): string {
  return [
    `arrival=${diagnostic.arrival ? 'yes' : 'no'}`,
    `senderType=${diagnostic.senderType}`,
    `senderTypeToken=${diagnostic.senderTypeToken}`,
    `msgType=${diagnostic.msgType}`,
    `chatType=${diagnostic.chatType}`,
    `scope=${diagnostic.scope}`,
    `chatMatch=${diagnostic.chatMatch ? 'yes' : 'no'}`,
    `senderMatch=${diagnostic.senderMatch ? 'yes' : 'no'}`,
    `mentionMatch=${diagnostic.mentionMatch ? 'yes' : 'no'}`,
    `prFound=${diagnostic.prFound ? 'yes' : 'no'}`,
    `reason=${diagnostic.reason}`
  ].join(' ')
}

/**
 * In-memory reuse of a *verified* sender identity. Only an event that already
 * passed the full trusted gate is recorded, and only when it carries a tenant
 * and uses the original single-group scope. The registry exposes nothing but
 * (chat, open_id) to the panel, never a display name, mention, title or user
 * identity from the card/event.
 *
 * It is deliberately not persisted: after a restart the panel must show
 * "unverified" rather than recycle an identity it can no longer prove.
 */
export class VerifiedTrustedSenderRegistry {
  private readonly records = new Map<
    string,
    { chatId: string; openId: string; verifiedAt: number }
  >()
  private readonly ttlMs: number
  private readonly maxEntries: number

  constructor(ttlMs = 24 * 60 * 60 * 1000, maxEntries = 100) {
    this.ttlMs = ttlMs
    this.maxEntries = maxEntries
  }

  /**
   * Records a sender only when the accepted request proves the same bot, the
   * exact chat and a tenant, and the request stayed in `chat` scope. Anything
   * else is ignored; callers cannot promote an unverified sender.
   */
  record(
    botId: string,
    request: Pick<TrustedReviewRequest, 'chatId' | 'senderBotOpenId' | 'scope' | 'tenantKey'>,
    now = Date.now()
  ): boolean {
    const normalizedBotId = botId?.trim() ?? ''
    const chatId = request.chatId?.trim() ?? ''
    const openId = request.senderBotOpenId?.trim() ?? ''
    const tenantKey = request.tenantKey?.trim() ?? ''
    const scope = request.scope ?? 'chat'
    if (!normalizedBotId || !chatId || !openId || !tenantKey || scope !== 'chat') return false
    if (!/^ou_[A-Za-z0-9_-]{1,128}$/.test(openId)) return false

    this.prune(now)
    this.records.set(`${normalizedBotId}\u0000${chatId}`, {
      chatId,
      openId,
      verifiedAt: now
    })
    while (this.records.size > this.maxEntries) {
      const oldest = this.records.keys().next().value
      if (oldest === undefined) break
      this.records.delete(oldest)
    }
    return true
  }

  /** Lists unexpired suggestions for exactly this bot. */
  list(botId: string, now = Date.now()): VerifiedSenderSuggestion[] {
    const prefix = `${botId?.trim() ?? ''}\u0000`
    if (!botId?.trim()) return []
    this.prune(now)
    const out: VerifiedSenderSuggestion[] = []
    for (const [key, record] of this.records) {
      if (!key.startsWith(prefix)) continue
      out.push({ chatId: record.chatId, openId: record.openId, verifiedAt: record.verifiedAt })
    }
    return out
  }

  clear(botId?: string): void {
    if (!botId) {
      this.records.clear()
      return
    }
    const prefix = `${botId.trim()}\u0000`
    for (const key of this.records.keys()) {
      if (key.startsWith(prefix)) this.records.delete(key)
    }
  }

  private prune(now: number): void {
    for (const [key, record] of this.records) {
      if (now - record.verifiedAt >= this.ttlMs) this.records.delete(key)
    }
  }
}

export interface TrustedReviewAdmission {
  /** True when this head may be reviewed now. */
  admitted: boolean
  /** Distinct heads for this PR reviewed before this request (current head excluded). */
  priorHeads: readonly string[]
  /** True when a different head was reviewed before, i.e. this is a re-review. */
  isRevision: boolean
}

/**
 * Loop prevention for the trusted path.
 *
 * - One message id is handled once, so a re-delivered event never reviews twice.
 * - A review is keyed by (group, source bot, PR, **head commit**), so a new push
 *   is a new review while a repeated notification for the same commit within the
 *   short window is suppressed. The cooldown never spans heads: it exists only
 *   to silence the same commit, never to block a re-review of a new one.
 */
export class TrustedNotificationGate {
  private readonly seenMessages: MessageDeduper
  private readonly recentReviews = new Map<string, number>()
  /** Per-PR heads seen so far, to tell a first review from a re-review. */
  private readonly reviewedHeads = new Map<string, string[]>()
  /** Per-PR window for the "cannot confirm the commit" reply, to avoid spam. */
  private readonly skipNotices = new Map<string, number>()
  private readonly prCooldownMs: number
  private readonly maxEntries: number
  private readonly maxHeadsPerPr = 20

  constructor(prCooldownMs = 10 * 60 * 1000, maxEntries = 200) {
    this.prCooldownMs = prCooldownMs
    this.maxEntries = maxEntries
    this.seenMessages = new MessageDeduper(prCooldownMs, maxEntries)
  }

  /** True when this message id is new; records it for the cooldown window. */
  admitMessage(messageId: string, now = Date.now()): boolean {
    return this.seenMessages.markIfNew(messageId, now)
  }

  private static prKey(chatId: string, senderBotOpenId: string, prUrl: string): string {
    return `${chatId}\u0000${senderBotOpenId}\u0000${prUrl}`
  }

  private pruneReviews(now: number): void {
    for (const [existingKey, timestamp] of this.recentReviews) {
      if (now - timestamp >= this.prCooldownMs) this.recentReviews.delete(existingKey)
    }
  }

  /**
   * Admits a review of one specific commit. The key includes the head SHA, so a
   * second notification for a pushed commit is admitted even inside the
   * cooldown, while a repeat of the same commit is suppressed.
   */
  admitReview(
    chatId: string,
    senderBotOpenId: string,
    prUrl: string,
    headSha: string,
    now = Date.now()
  ): TrustedReviewAdmission {
    const prKey = TrustedNotificationGate.prKey(chatId, senderBotOpenId, prUrl)
    const head = headSha.trim()
    const priorHeads = (this.reviewedHeads.get(prKey) ?? []).filter((known) => known !== head)
    const isRevision = priorHeads.length > 0
    if (!head) return { admitted: false, priorHeads, isRevision }

    const key = `${prKey}\u0000${head}`
    this.pruneReviews(now)
    const last = this.recentReviews.get(key)
    if (last !== undefined && now - last < this.prCooldownMs) {
      return { admitted: false, priorHeads, isRevision }
    }
    this.recentReviews.set(key, now)
    if (this.recentReviews.size > this.maxEntries) {
      const oldest = this.recentReviews.keys().next().value
      if (oldest !== undefined) this.recentReviews.delete(oldest)
    }

    const previous = this.reviewedHeads.get(prKey) ?? []
    const next = previous.includes(head)
      ? previous
      : [...previous, head].slice(-this.maxHeadsPerPr)
    this.reviewedHeads.delete(prKey)
    this.reviewedHeads.set(prKey, next)
    while (this.reviewedHeads.size > this.maxEntries) {
      const oldest = this.reviewedHeads.keys().next().value
      if (oldest === undefined) break
      this.reviewedHeads.delete(oldest)
    }
    return { admitted: true, priorHeads, isRevision }
  }

  /**
   * True at most once per PR per window. Used when the head cannot be verified:
   * the review is skipped, and the group gets one explanation instead of one
   * per repeated notification.
   */
  admitSkipNotice(chatId: string, senderBotOpenId: string, prUrl: string, now = Date.now()): boolean {
    const key = TrustedNotificationGate.prKey(chatId, senderBotOpenId, prUrl)
    for (const [existingKey, timestamp] of this.skipNotices) {
      if (now - timestamp >= this.prCooldownMs) this.skipNotices.delete(existingKey)
    }
    const last = this.skipNotices.get(key)
    if (last !== undefined && now - last < this.prCooldownMs) return false
    this.skipNotices.set(key, now)
    while (this.skipNotices.size > this.maxEntries) {
      const oldest = this.skipNotices.keys().next().value
      if (oldest === undefined) break
      this.skipNotices.delete(oldest)
    }
    return true
  }
}
