import {
  DEFAULT_TRIGGER_RULES,
  DEFAULT_TRUSTED_NOTIFICATION_CONFIG,
  type BotPluginSetting,
  type BotTriggerRules,
  type TrustedNotificationConfig
} from './types'

export const TRUSTED_SOURCE_NOTIFICATION_PLUGIN_ID = 'trusted-source-notification'

/**
 * There is exactly one allowed-sender list per bot (`triggers.allowUsers`).
 * It intentionally holds both human open_ids and trusted source-bot open_ids;
 * the event's real `sender_type` decides which path may use an entry.
 *
 * These helpers do not inspect the shape of an id. Identity is only ever an
 * exact string match against the structured event field, never a display name
 * or a guess based on the `ou_` prefix.
 */
export function normalizeAllowedSenders(values: readonly string[] | undefined): string[] {
  const out: string[] = []
  for (const value of values ?? []) {
    if (typeof value !== 'string') continue
    const trimmed = value.trim()
    if (trimmed && !out.includes(trimmed)) out.push(trimmed)
  }
  return out
}

/**
 * Migrates a legacy `trustedNotifications.senderBotOpenId` into the single
 * allowed-sender list without losing any existing id. It only preserves an
 * identity that was already configured; it never invents or expands one.
 */
export function mergeLegacyTrustedSenders(
  existing: readonly string[] | undefined,
  legacySenderBotOpenId: string | undefined
): string[] {
  const merged = normalizeAllowedSenders(existing)
  const legacy = typeof legacySenderBotOpenId === 'string' ? legacySenderBotOpenId.trim() : ''
  if (legacy && !merged.includes(legacy)) merged.push(legacy)
  return merged
}

export function isAllowedSender(
  allowed: readonly string[] | undefined,
  openId: string | undefined
): boolean {
  const candidate = typeof openId === 'string' ? openId.trim() : ''
  if (!candidate) return false
  return normalizeAllowedSenders(allowed).includes(candidate)
}

/** True when the combined list contains at least one configured id. */
export function hasAllowedSenders(triggers: Pick<BotTriggerRules, 'allowUsers'>): boolean {
  return normalizeAllowedSenders(triggers.allowUsers).length > 0
}

/**
 * Same trim/de-dupe normalization for the merged group list. `allowChats` is
 * the single group list: it still gates ordinary user messages, and the
 * trusted `chat` scope also follows it (see `resolveTrustedChatIds`).
 */
export function normalizeChatIds(values: readonly string[] | undefined): string[] {
  return normalizeAllowedSenders(values)
}

/**
 * Groups the trusted `chat` scope accepts, without ever widening an old config.
 *
 * Precedence is deliberate:
 * 1. A non-empty legacy `trustedNotifications.chatId` wins, so loading an old
 *    config keeps exactly its previously pinned group.
 * 2. Otherwise the merged `triggers.allowChats` list is used.
 *
 * The legacy pin is never copied into `allowChats` automatically: that list
 * also admits ordinary users in those groups, so a migration must not turn a
 * notification pin into broader user access. The panel clears `chatId` only
 * after the operator explicitly edits the group list.
 */
export function resolveTrustedChatIds(
  config: TrustedNotificationConfig | undefined,
  allowChats: readonly string[] | undefined
): string[] {
  const legacyChatId = typeof config?.chatId === 'string' ? config.chatId.trim() : ''
  if (legacyChatId) return [legacyChatId]
  return normalizeChatIds(allowChats)
}

/**
 * Load-time migration shared by the store and tests.
 *
 * - Preserves every existing allowed sender.
 * - Merges the legacy `trustedNotifications.senderBotOpenId` into that one
 *   list (no lost id, no new list).
 * - Defaults a missing/unknown scope to `chat`, so an old config is never
 *   widened by a missing field.
 * - Preserves `chatId` exactly; a missing chat id is not promoted to anyGroup.
 * - Normalizes the merged group list in place (trim/de-dupe) without adding the
 *   legacy chat id to it, so user-message access never widens on load.
 */
export function migrateTrustedNotificationSettings(
  triggers: Partial<BotTriggerRules> | undefined,
  trusted: TrustedNotificationConfig | undefined
): { triggers: BotTriggerRules; trustedNotifications: TrustedNotificationConfig } {
  const mergedTriggers: BotTriggerRules = { ...DEFAULT_TRIGGER_RULES, ...(triggers ?? {}) }
  const allowUsers = mergeLegacyTrustedSenders(
    mergedTriggers.allowUsers,
    trusted?.senderBotOpenId
  )
  return {
    triggers: {
      ...mergedTriggers,
      allowUsers,
      allowChats: normalizeChatIds(mergedTriggers.allowChats)
    },
    trustedNotifications: {
      enabled: trusted ? trusted.enabled === true : DEFAULT_TRUSTED_NOTIFICATION_CONFIG.enabled,
      scope: trusted?.scope === 'anyGroup' ? 'anyGroup' : 'chat',
      chatId: typeof trusted?.chatId === 'string' ? trusted.chatId.trim() : ''
    }
  }
}

/**
 * Moves the legacy Bot-level trusted-notification settings into the official
 * plugin without broadening either the plugin scope or the Agent allow-lists.
 * Existing plugin configuration always wins and is never rewritten.
 */
export function migrateTrustedNotificationToPlugin(
  triggers: Partial<BotTriggerRules> | undefined,
  trusted: TrustedNotificationConfig | undefined,
  plugins: Record<string, BotPluginSetting> | undefined
): { triggers: BotTriggerRules; plugins?: Record<string, BotPluginSetting> } {
  const normalizedTriggers: BotTriggerRules = {
    ...DEFAULT_TRIGGER_RULES,
    ...(triggers ?? {}),
    allowUsers: normalizeAllowedSenders(triggers?.allowUsers),
    allowChats: normalizeChatIds(triggers?.allowChats),
    denyUsers: normalizeAllowedSenders(triggers?.denyUsers),
    denyChats: normalizeChatIds(triggers?.denyChats),
    adminUsers: normalizeAllowedSenders(triggers?.adminUsers)
  }

  if (plugins?.[TRUSTED_SOURCE_NOTIFICATION_PLUGIN_ID]) {
    return { triggers: normalizedTriggers, plugins }
  }

  const legacySender = trusted?.senderBotOpenId?.trim() ?? ''
  const legacyChatId = trusted?.chatId?.trim() ?? ''
  const shouldMigrate = Boolean(
    trusted && (trusted.enabled || trusted.scope === 'anyGroup' || legacySender || legacyChatId)
  )
  if (!shouldMigrate) {
    return {
      triggers: normalizedTriggers,
      ...(plugins ? { plugins } : {})
    }
  }

  // Older 0.6-era normalization moved the source bot into allowUsers and
  // removed senderBotOpenId. When that happened, copying the existing list is
  // the only fail-closed way to preserve the exact set previously consulted;
  // the plugin still accepts only structured application senders.
  const senderOpenIds = legacySender
    ? [legacySender]
    : normalizeAllowedSenders(normalizedTriggers.allowUsers)
  const chatIds = legacyChatId
    ? [legacyChatId]
    : normalizeChatIds(normalizedTriggers.allowChats)

  return {
    triggers: normalizedTriggers,
    plugins: {
      ...(plugins ?? {}),
      [TRUSTED_SOURCE_NOTIFICATION_PLUGIN_ID]: {
        enabled: trusted?.enabled === true,
        config: {
          senderOpenIds,
          scope: trusted?.scope === 'anyGroup' ? 'anyGroup' : 'chat',
          chatIds
        }
      }
    }
  }
}
