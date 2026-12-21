import type { TrustedNotificationScope, VerifiedSenderSuggestion } from '../../shared/types'
import type { Dictionary } from '../i18n'
import { hasUsableTrustedChatScope, parseChatIdList } from '../chatPickerState'

interface ListsSectionProps {
  allowUsers: string
  allowChats: string
  denyUsers: string
  denyChats: string
  adminUsers: string
  onAllowUsersInput: (value: string) => void
  onAllowChatsInput: (value: string) => void
  onDenyUsersInput: (value: string) => void
  onDenyChatsInput: (value: string) => void
  onAdminUsersInput: (value: string) => void
  onPickAllowChats: () => void
  onPickDenyChats: () => void
  trustedScope: TrustedNotificationScope
  /** Legacy pin still in effect; shown so a hidden group is never silent. */
  legacyTrustedChatId?: string
  onTrustedScopeChange: (scope: TrustedNotificationScope) => void
  senderSuggestion: VerifiedSenderSuggestion | null
  senderAlreadyAllowed: boolean
  onUseSenderSuggestion: () => void
  t: Dictionary
}

/**
 * The single allow/deny/admin list editor.
 *
 * Trusted notification settings deliberately live inside this section instead
 * of a separate card: there is one Allowed senders list, and the optional group
 * scope is the only extra control. The merged group list is rendered exactly
 * once, and only for the `chat` ("指定群") scope — `anyGroup` shows no group
 * input at all. That list still gates ordinary user messages, so hiding it must
 * disclose the saved values that remain in effect, and migrating an old config
 * must never copy its pin into this list (that would widen user access).
 *
 * The inline diagnostics note also carries the opt-in rule — a real edit here
 * plus Save changes is the confirmation, and saving unrelated settings never
 * flips the stored `enabled` flag.
 */
export function ListsSection({
  allowUsers,
  allowChats,
  denyUsers,
  denyChats,
  adminUsers,
  onAllowUsersInput,
  onAllowChatsInput,
  onDenyUsersInput,
  onDenyChatsInput,
  onAdminUsersInput,
  onPickAllowChats,
  onPickDenyChats,
  trustedScope,
  legacyTrustedChatId,
  onTrustedScopeChange,
  senderSuggestion,
  senderAlreadyAllowed,
  onUseSenderSuggestion,
  t
}: ListsSectionProps) {
  const chatIds = parseChatIdList(allowChats)
  const legacyPin = (legacyTrustedChatId ?? '').trim()
  const legacyPinOnly = Boolean(legacyPin) && !chatIds.includes(legacyPin)
  const usableChatScope = hasUsableTrustedChatScope(trustedScope, allowChats, legacyPin)
  return (
    <details class="fab-details fab-details-flat">
      <summary class="fab-details-summary">
        <span class="fab-details-chevron" aria-hidden="true" />
        <span class="fab-label">{t.listsSection}</span>
      </summary>
      <div class="fab-details-body fab-stack">
        <div class="fab-field-row">
          <div class="fab-field">
            <label class="fab-label">{t.allowUsers}</label>
            <textarea
              class="fab-textarea"
              style="min-height: 64px;"
              value={allowUsers}
              onInput={(e) => onAllowUsersInput(e.currentTarget.value)}
              data-testid="allow-users"
            />
            <span class="fab-hint">{t.allowUsersHint}</span>
            <span class="fab-hint" data-testid="trusted-allowed-senders-hint">
              {t.trustedAllowedSendersHint}
            </span>
          </div>
        </div>

        <div class="fab-trusted-inline" data-testid="trusted-notification-inline">
          <div class="fab-field">
            <label class="fab-label">{t.trustedScopeLabel}</label>
            <div class="fab-scope-choice" role="radiogroup" aria-label={t.trustedScopeLabel}>
              <label
                class={`fab-scope-option ${trustedScope === 'chat' ? 'is-active' : ''}`}
                data-testid="trusted-scope-chat"
              >
                <input
                  type="radio"
                  name="fab-trusted-scope"
                  checked={trustedScope === 'chat'}
                  onChange={() => onTrustedScopeChange('chat')}
                />
                <span>
                  <strong>{t.trustedScopeChat}</strong>
                  <small>{t.trustedScopeChatHint}</small>
                </span>
              </label>
              <label
                class={`fab-scope-option ${trustedScope === 'anyGroup' ? 'is-active' : ''}`}
                data-testid="trusted-scope-any-group"
              >
                <input
                  type="radio"
                  name="fab-trusted-scope"
                  checked={trustedScope === 'anyGroup'}
                  onChange={() => onTrustedScopeChange('anyGroup')}
                />
                <span>
                  <strong>{t.trustedScopeAnyGroup}</strong>
                  <small>{t.trustedScopeAnyGroupHint}</small>
                </span>
              </label>
            </div>
          </div>
          {trustedScope === 'chat' ? (
            <div class="fab-field" data-testid="trusted-chat-scope">
              <div class="fab-row-between">
                <label class="fab-label">{t.allowChats}</label>
                <button
                  type="button"
                  class="fab-btn fab-btn-sm"
                  onClick={onPickAllowChats}
                  data-testid="pick-allow-chats"
                >
                  {t.pickGroup}
                </button>
              </div>
              <textarea
                class="fab-textarea"
                style="min-height: 64px;"
                value={allowChats}
                onInput={(e) => onAllowChatsInput(e.currentTarget.value)}
                data-testid="allow-chats"
              />
              <span class="fab-hint" data-testid="trusted-group-list-hint">
                {t.trustedGroupListHint}
              </span>
              {!usableChatScope && (
                <div class="fab-alert fab-alert-warn" role="alert" data-testid="trusted-chat-scope-empty">
                  {t.trustedChatScopeEmptyWarning}
                </div>
              )}
              {legacyPinOnly && (
                <div class="fab-alert fab-alert-warn" role="note" data-testid="trusted-legacy-chat-pin">
                  {t.trustedLegacyChatPinned}
                </div>
              )}
            </div>
          ) : (
            <>
              <div class="fab-hint" data-testid="trusted-any-group-note">
                {t.trustedScopeAnyGroupChatIgnored}
              </div>
              {chatIds.length > 0 && (
                <div class="fab-alert fab-alert-warn" role="note" data-testid="allow-chats-hidden-warning">
                  {t.trustedAnyGroupSavedChatsStillApply}
                </div>
              )}
            </>
          )}
          {senderSuggestion ? (
            <div class="fab-card" data-testid="trusted-sender-suggestion">
              <div class="fab-hint">
                <strong>{t.trustedSenderSuggestionTitle}</strong>
                <br />
                {t.trustedSenderSuggestionDesc}
              </div>
              <div class="fab-row-between">
                <code>{senderSuggestion.openId}</code>
                <button
                  type="button"
                  class="fab-btn fab-btn-sm"
                  disabled={senderAlreadyAllowed}
                  onClick={onUseSenderSuggestion}
                  data-testid="trusted-sender-use"
                >
                  {senderAlreadyAllowed ? t.trustedSenderAlreadyAllowed : t.trustedSenderUse}
                </button>
              </div>
            </div>
          ) : (
            <div class="fab-hint" data-testid="trusted-sender-unverified">
              {trustedScope === 'anyGroup'
                ? t.trustedSenderAnyGroupUnverified
                : t.trustedSenderUnverified}
            </div>
          )}
          <div class="fab-hint" role="note" data-testid="trusted-notify-diagnostics">
            {t.trustedNotifyDiagnosticsOnly}
          </div>
        </div>

        <div class="fab-field-row">
          <div class="fab-field">
            <label class="fab-label">{t.denyUsers}</label>
            <textarea
              class="fab-textarea"
              style="min-height: 54px;"
              value={denyUsers}
              onInput={(e) => onDenyUsersInput(e.currentTarget.value)}
            />
          </div>
          <div class="fab-field">
            <div class="fab-row-between">
              <label class="fab-label">{t.denyChats}</label>
              <button
                type="button"
                class="fab-btn fab-btn-sm"
                onClick={onPickDenyChats}
                data-testid="pick-deny-chats"
              >
                {t.pickGroup}
              </button>
            </div>
            <textarea
              class="fab-textarea"
              style="min-height: 54px;"
              value={denyChats}
              onInput={(e) => onDenyChatsInput(e.currentTarget.value)}
            />
          </div>
        </div>

        <div class="fab-field">
          <label class="fab-label">{t.adminUsers}</label>
          <textarea
            class="fab-textarea"
            style="min-height: 50px;"
            value={adminUsers}
            onInput={(e) => onAdminUsersInput(e.currentTarget.value)}
          />
        </div>
      </div>
    </details>
  )
}
