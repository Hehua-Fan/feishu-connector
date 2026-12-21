import { isVerifiableChatId } from '../shared/chatDirectory'
import type {
  TrustedNotificationConfig,
  TrustedNotificationScope,
  VerifiedSenderSuggestion
} from '../shared/types'

export type ChatPickerTarget = 'allowChats' | 'denyChats'

/**
 * The editable fields a picker is allowed to touch. Everything else in the
 * draft (switches, allowed-sender list, unrelated lists) must stay untouched.
 * There is exactly one group list: `allowChats` gates ordinary user messages
 * and is also the trusted notification `chat` scope.
 */
export interface ChatSelectionDraft {
  allowChats: string
  denyChats: string
}

/** Newline-separated list matching the textarea format, de-duplicated. */
export function appendChatId(list: string, chatId: string): string {
  const existing = list
    .split(/[\n,]+/)
    .map((value) => value.trim())
    .filter(Boolean)
  if (!existing.includes(chatId)) existing.push(chatId)
  return existing.join('\n')
}

/** Parses the merged group textarea into exact, de-duplicated chat ids. */
export function parseChatIdList(list: string): string[] {
  return list
    .split(/[\n,]+/)
    .map((value) => value.trim())
    .filter((value, index, values) => value.length > 0 && values.indexOf(value) === index)
}

/**
 * Applies a user's explicit pick to the draft. Only the chat id field for the
 * chosen target changes: it never enables trusted notifications by itself,
 * never fills a sender, and never saves anything. The caller decides whether
 * picking a group counts as the explicit opt-in edit.
 */
export function applyChatSelectionToDraft(
  draft: ChatSelectionDraft,
  target: ChatPickerTarget,
  chatId: string
): ChatSelectionDraft {
  const id = chatId.trim()
  if (!isVerifiableChatId(id)) return draft
  if (target === 'allowChats') {
    return { ...draft, allowChats: appendChatId(draft.allowChats, id) }
  }
  return { ...draft, denyChats: appendChatId(draft.denyChats, id) }
}

export interface ChatPickerSession {
  botId: string
  target: ChatPickerTarget
}

/**
 * A picker opened for one bot must never keep its results after the editor
 * switches bots. The App closes the picker and this helper makes the rule
 * explicit and testable.
 */
export function resetChatPickerOnBotSwitch<T extends ChatPickerSession>(
  session: T | null,
  currentBotId: string | null | undefined
): T | null {
  if (!session) return null
  if (!currentBotId || session.botId !== currentBotId) return null
  return session
}

/**
 * Only an exact (bot-provided, same-chat) suggestion is offered. The caller
 * passes suggestions the worker scoped to this bot; a missing entry means
 * "unverified", not "guess from a mention or display name".
 */
export function findVerifiedSenderSuggestion(
  suggestions: readonly VerifiedSenderSuggestion[] | undefined,
  chatId: string
): VerifiedSenderSuggestion | null {
  const id = chatId.trim()
  if (!id) return null
  return suggestions?.find((item) => item.chatId === id && /^ou_[A-Za-z0-9_-]{1,128}$/.test(item.openId)) ?? null
}

/** Offers a suggestion for any group currently in the merged allow list. */
export function findVerifiedSenderSuggestionForChats(
  suggestions: readonly VerifiedSenderSuggestion[] | undefined,
  allowChats: string
): VerifiedSenderSuggestion | null {
  for (const chatId of parseChatIdList(allowChats)) {
    const suggestion = findVerifiedSenderSuggestion(suggestions, chatId)
    if (suggestion) return suggestion
  }
  return null
}

export interface TrustedNotificationDraft {
  scope: TrustedNotificationScope
  /** The single merged group list edited in the trusted scope area. */
  allowChats: string
  /**
   * True when the operator actually touched the merged group list. That is the
   * only action that adopts the list as the trusted chat scope and clears the
   * legacy `chatId` pin; a mere scope toggle keeps the legacy pin.
   */
  adoptGroupList: boolean
}

/**
 * Computes the trusted-notification config written by Save changes.
 *
 * There is no standalone enable switch in the panel. The stored `enabled` flag
 * is preserved when already on, and turns on only after an explicit edit inside
 * the merged section (changing scope, editing/picking the group list, or using
 * the verified-sender action) followed by Save. Loading the panel, saving
 * unrelated settings, or removing the old checkbox never flips a previously
 * off config.
 *
 * Group handling:
 * - Editing the group list (`adoptGroupList`) clears the legacy `chatId`, so
 *   the merged `triggers.allowChats` list becomes authoritative.
 * - A scope toggle alone preserves the legacy pin, so an old pinned config is
 *   never silently dropped (or widened) by loading/saving the panel.
 * - An empty group list never turns `chat` into `anyGroup`; the caller blocks
 *   the opt-in and the runtime reports `chat_unset`.
 */
export function resolveTrustedNotificationSave(
  base: TrustedNotificationConfig | undefined,
  draft: TrustedNotificationDraft,
  explicitEdit: boolean,
  baseAllowChats?: string
): TrustedNotificationConfig {
  const scope = draft.scope
  const baseScope = base?.scope ?? 'chat'
  const baseChatId = (base?.chatId ?? '').trim()
  const groupsChanged =
    baseAllowChats !== undefined &&
    parseChatIdList(baseAllowChats).join('\n') !== parseChatIdList(draft.allowChats).join('\n')
  const editedHere = scope !== baseScope || groupsChanged
  const chatId = draft.adoptGroupList ? '' : baseChatId
  return {
    enabled: base?.enabled === true || explicitEdit || editedHere,
    scope,
    chatId
  }
}

/**
 * A `chat` scope is usable only when it has at least one group: the merged
 * list, or the legacy pin that is still in effect. `anyGroup` is always usable
 * but only because the operator chose it explicitly.
 */
export function hasUsableTrustedChatScope(
  scope: TrustedNotificationScope,
  allowChats: string,
  legacyChatId: string | undefined
): boolean {
  if (scope !== 'chat') return true
  if ((legacyChatId ?? '').trim()) return true
  return parseChatIdList(allowChats).length > 0
}

/**
 * Explicitly adds a suggestion to the single allowed-sender list. No format
 * guessing: the worker already verified this exact app sender in this chat.
 */
export function appendAllowedSender(list: string, openId: string): string {
  const values = list
    .split(/[\n,]+/)
    .map((value) => value.trim())
    .filter(Boolean)
  const id = openId.trim()
  if (id && !values.includes(id)) values.push(id)
  return values.join('\n')
}

export function isAllowedSenderInList(list: string, openId: string): boolean {
  const id = openId.trim()
  if (!id) return false
  return list
    .split(/[\n,]+/)
    .map((value) => value.trim())
    .includes(id)
}
