import type { TrustedNotificationConfig, TrustedNotificationScope, VerifiedSenderSuggestion } from '../../../shared/types'
import { TRUSTED_SOURCE_NOTIFICATION_PLUGIN_ID } from '../../../shared/trustedSenders'
import type { RawFeishuMessageEvent } from '../../feishu/messageParser'
import {
  evaluateTrustedNotificationWithCardContent,
  formatTrustedDiagnostic,
  TrustedNotificationGate,
  VerifiedTrustedSenderRegistry
} from '../../feishu/trustedNotification'
import type { BridgePlugin } from '../types'

export { TRUSTED_SOURCE_NOTIFICATION_PLUGIN_ID }

const gates = new Map<string, TrustedNotificationGate>()
const verifiedSenders = new VerifiedTrustedSenderRegistry()

function gateForBot(botId: string): TrustedNotificationGate {
  let gate = gates.get(botId)
  if (!gate) {
    gate = new TrustedNotificationGate()
    gates.set(botId, gate)
  }
  return gate
}

function readStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const out: string[] = []
  for (const item of value) {
    if (typeof item !== 'string') continue
    const normalized = item.trim()
    if (normalized && !out.includes(normalized)) out.push(normalized)
  }
  return out
}

function readScope(value: unknown): TrustedNotificationScope | 'invalid' {
  if (value === 'chat' || value === 'anyGroup') return value
  return 'invalid'
}

export function listTrustedSourceVerifiedSenders(botId: string): VerifiedSenderSuggestion[] {
  return verifiedSenders.list(botId)
}

export function clearTrustedSourceVerifiedSenders(botId?: string): void {
  verifiedSenders.clear(botId)
  if (botId) gates.delete(botId)
  else gates.clear()
}

const DOC = `### 可信来源通知

接收另一个飞书机器人发送的 PR 通知，并在普通用户消息解析前完成独立校验。

- **可信发送者 Open ID**：只匹配事件结构化字段里的应用机器人 open_id，不读取显示名或正文中的身份声明。
- **指定群**：只接受下方群列表中的通知；群选择器只写入本插件配置，不会放宽 Agent 的允许群。
- **任意群**：必须显式选择；不会从空群列表自动推断。
- 必须结构化 @ 当前机器人、租户一致，并且可见内容中恰好包含一个 GitHub PR URL。
- 默认关闭；当前只记录脱敏诊断和已核实发送者，本插件不启动 Agent，也不执行 GitHub 写操作。
- 诊断结束后事件交回普通接收路径；其他机器人消息是否回复由宿主接收规则决定，不由本插件派发。

普通用户消息继续走原有 Agent 规则，本插件配置与 Agent 的允许/拒绝名单完全独立。`

const DOC_EN = `### Trusted Source Notifications

Accept PR notifications posted by another Feishu bot and authenticate them before the normal user-message parser.

- **Trusted sender Open IDs** match only the structured application sender open_id from the event.
- **Selected groups** are stored only in this plugin and never widen the Agent allow-list.
- **Any group** must be selected explicitly; an empty group list never enables it.
- The event must structurally mention this bot, stay in the same tenant, and expose exactly one GitHub PR URL.
- Disabled by default. Accepted events currently produce redacted diagnostics only. This plugin does not start an Agent or perform GitHub writes.
- After diagnostics, the event returns to the normal receive path. Whether another bot's message is answered is decided there, not by this plugin.

Normal user messages keep using the existing Agent rules. Plugin authorization is fully separate from Agent allow/deny lists.`

export const trustedSourceNotificationPlugin: BridgePlugin = {
  meta: {
    id: TRUSTED_SOURCE_NOTIFICATION_PLUGIN_ID,
    name: '可信来源通知',
    nameEn: 'Trusted Source Notifications',
    version: '1.0.0',
    author: 'Feishu Connector',
    description: '独立校验可信机器人发送的 PR 通知，并提供按 Bot 隔离的群选择配置。',
    descriptionEn:
      'Authenticate trusted bot PR notifications with per-bot sender and group configuration.',
    category: 'event',
    builtin: true,
    defaultEnabled: false,
    hooks: ['beforeMessageParse'],
    docs: DOC,
    docsEn: DOC_EN,
    configSchema: [
      {
        key: 'securityNotice',
        label: '插件授权与 Agent 规则相互独立',
        labelEn: 'Plugin authorization is separate from Agent rules',
        type: 'notice',
        description: '这里的发送者和群只用于可信通知，不会加入 Agent 的允许用户或允许群。',
        descriptionEn:
          'Senders and groups configured here are used only for trusted notifications and are never added to Agent allow-lists.'
      },
      {
        key: 'senderOpenIds',
        label: '可信发送者 Open ID',
        labelEn: 'Trusted sender Open IDs',
        type: 'tags',
        defaultValue: [],
        placeholder: 'ou_xxx, ou_yyy',
        description: '精确匹配应用机器人 sender open_id；多个值用逗号或换行分隔。',
        descriptionEn:
          'Exact application sender open_id values; separate multiple entries with commas or new lines.'
      },
      {
        key: 'scope',
        label: '通知群范围',
        labelEn: 'Notification group scope',
        type: 'radio',
        defaultValue: 'chat',
        options: [
          { value: 'chat', label: '指定群', labelEn: 'Selected groups' },
          { value: 'anyGroup', label: '任意群', labelEn: 'Any group' }
        ],
        description: '任意群必须显式选择；空群列表不会自动放宽范围。',
        descriptionEn:
          'Any group must be selected explicitly; an empty list never broadens the scope.'
      },
      {
        key: 'chatIds',
        label: '可信通知群',
        labelEn: 'Trusted notification groups',
        type: 'chat-picker',
        defaultValue: [],
        placeholder: 'oc_xxx',
        description: '指定群模式下生效。可手动输入 chat_id，或从当前 Bot 已加入的群中选择。',
        descriptionEn:
          'Used in selected-groups mode. Enter chat_id values or choose from groups joined by this Bot.',
        visibleWhen: { key: 'scope', equals: 'chat' }
      }
    ]
  },

  async beforeMessageParse(ctx) {
    const raw = ctx.rawEvent as RawFeishuMessageEvent
    const scope = readScope(ctx.config.scope)
    const config = {
      enabled: true,
      scope,
      chatId: ''
    } as TrustedNotificationConfig
    const decision = await evaluateTrustedNotificationWithCardContent(
      config,
      raw,
      ctx.bot.botOpenId,
      readStringList(ctx.config.senderOpenIds),
      readStringList(ctx.config.chatIds),
      { fetchCardContent: ctx.fetchCardContent }
    )

    if (decision.kind === 'not-applicable') return { action: 'pass' }

    ctx.log('info', formatTrustedDiagnostic(decision.diagnostic))
    if (decision.kind === 'rejected') {
      // Diagnostics only. The normal receive path decides whether to reply.
      return { action: 'pass' }
    }

    if (!gateForBot(ctx.bot.id).admitMessage(decision.request.messageId)) {
      ctx.log('info', `${formatTrustedDiagnostic(decision.diagnostic)} gate=duplicate_message`)
      return { action: 'pass' }
    }

    verifiedSenders.record(ctx.bot.id, decision.request)
    ctx.log('info', 'verified dispatch=disabled reason=feature_not_enabled github=none')
    // Reply, if any, is handled by the normal bot-message path, not this plugin.
    return { action: 'pass' }
  }
}
