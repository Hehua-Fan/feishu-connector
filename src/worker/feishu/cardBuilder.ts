import type * as Lark from '@larksuiteoapi/node-sdk'
import type { FeishuChatType, OrcaAgentStatusChangedEvent } from '../../shared/types'
import type { AgentProcessStep } from '../agents/types'
import type { LogStore } from '../store/logStore'
import { stripStreamingFollowUps } from './followUp'
import type { UploadedReplyImage } from './outboundMedia'

const MAX_CARD_MARKDOWN_LEN = 24_000
const MAX_CARD_JSON_BYTES = 28 * 1024
const SMART_FOLD_THRESHOLD_LEN = 2_400
const SMART_FOLD_PREVIEW_LEN = 1_400

const utf8Encoder = new TextEncoder()

export function utf8ByteLength(text: string): number {
  return utf8Encoder.encode(text).byteLength
}

function countFenceMarkers(text: string): number {
  const matches = text.match(/(?:^|\n)[ \t]{0,3}```/g)
  return matches ? matches.length : 0
}

export function ensureBalancedFences(text: string): string {
  return countFenceMarkers(text) % 2 === 1 ? `${text}\n\`\`\`` : text
}

function snapCodePointBoundary(text: string, idx: number): number {
  if (idx <= 0) return 0
  if (idx >= text.length) return text.length
  const code = text.charCodeAt(idx)
  if (code >= 0xdc00 && code <= 0xdfff) {
    const prev = text.charCodeAt(idx - 1)
    if (prev >= 0xd800 && prev <= 0xdbff) return idx - 1
  }
  return idx
}

function buildTruncatedBody(text: string, endIdx: number): string {
  const prefix = text.slice(0, snapCodePointBoundary(text, endIdx))
  const suffix = countFenceMarkers(prefix) % 2 === 1 ? '\n…\n```\n\n*(内容过长已截断)*' : '\n\n… *(内容过长已截断)*'
  return `${prefix}${suffix}`
}

export function splitSmartFoldBody(
  text: string,
  threshold = SMART_FOLD_THRESHOLD_LEN,
  previewTarget = SMART_FOLD_PREVIEW_LEN
): { preview: string; rest: string } | null {
  if (!text || text.length <= threshold) return null
  const lines = text.split('\n')
  let inFence = false
  let chars = 0
  let splitIdx = -1
  let lastSafeOutsideFence = -1

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]!
    const isFence = /^[ \t]{0,3}(?:```|~~~)/.test(line)
    if (isFence) inFence = !inFence
    chars += line.length + 1
    if (!inFence && !isFence) {
      const nextLine = lines[i + 1] ?? ''
      const isHeading = /^[ \t]{0,3}#{1,6}[ \t]/.test(line)
      const isTableRow = /^\s*\|/.test(line) && /^\s*\|/.test(nextLine)
      if (!isHeading && !isTableRow && (line.trim() === '' || nextLine.trim() === '')) {
        lastSafeOutsideFence = i
        if (chars >= previewTarget) {
          splitIdx = i
          break
        }
      }
    }
  }

  const chosen = splitIdx >= 0 ? splitIdx : lastSafeOutsideFence
  if (chosen < 0 || chosen >= lines.length - 1) return null
  const preview = lines.slice(0, chosen + 1).join('\n').trimEnd()
  const rest = lines.slice(chosen + 1).join('\n').trimStart()
  if (!preview || !rest || rest.length < 200) return null
  return { preview: ensureBalancedFences(preview), rest: ensureBalancedFences(rest) }
}

export function fitCardJsonString(
  rawBody: string,
  render: (body: string) => Record<string, unknown>,
  maxBytes = MAX_CARD_JSON_BYTES
): string {
  const capped = rawBody.length > MAX_CARD_MARKDOWN_LEN ? buildTruncatedBody(rawBody, MAX_CARD_MARKDOWN_LEN - 40) : ensureBalancedFences(rawBody)
  const fullJson = JSON.stringify(render(capped))
  if (utf8ByteLength(fullJson) <= maxBytes) return fullJson

  const source = rawBody.length > MAX_CARD_MARKDOWN_LEN ? rawBody.slice(0, snapCodePointBoundary(rawBody, MAX_CARD_MARKDOWN_LEN)) : rawBody
  let lo = 0
  let hi = source.length
  let bestJson: string | null = null
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1
    const candidateJson = JSON.stringify(render(buildTruncatedBody(source, mid)))
    if (utf8ByteLength(candidateJson) <= maxBytes) {
      bestJson = candidateJson
      lo = mid + 1
    } else {
      hi = mid - 1
    }
  }
  if (bestJson) return bestJson
  const fallbackJson = JSON.stringify(render('… *(内容过长已截断)*'))
  return utf8ByteLength(fallbackJson) <= maxBytes ? fallbackJson : JSON.stringify(render('…'))
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function truncateCardText(text: string): string {
  if (text.length <= MAX_CARD_MARKDOWN_LEN) return text
  return `${text.slice(0, MAX_CARD_MARKDOWN_LEN - 40)}\n\n… *(内容过长已截断)*`
}

export function formatProcessNotes(notes: string[]): string {
  if (!notes || notes.length === 0) return ''
  return notes
    .map((note, idx) => `**过程 ${idx + 1}**\n${note.trim()}`)
    .filter(Boolean)
    .join('\n\n')
}

export function formatStepsMarkdown(steps: AgentProcessStep[]): string {
  if (!steps || steps.length === 0) return ''
  return steps
    .slice(0, 30)
    .map((s, idx) => {
      const icon =
        s.state === 'completed' || s.state === 'done'
          ? '✅'
          : s.state === 'failed' || s.state === 'error'
            ? '❌'
            : '🔄'
      return `${idx + 1}. ${icon} \`${s.name}\` *(${s.state})*`
    })
    .join('\n')
}

export interface FollowUpButtonContext {
  botId: string
  chatId: string
  chatType: FeishuChatType
  threadId?: string
  suggestions: string[]
  topicCursor?: string
}

export interface StopButtonContext {
  botId: string
  sessionKey: string
}

export interface WorkspaceSwitcherContext {
  botId: string
  currentWorkspaceId?: string
  workspaces: Array<{ id: string; label: string }>
}

export interface ReplyCardOptions {
  title: string
  body: string
  status: 'streaming' | 'done' | 'error' | 'cancelled'
  streamingMode?: boolean
  /** When false, renders the colored card header banner. Default true (hidden). */
  hideHeader?: boolean
  footer?: string
  voiceTranscript?: string
  mergedCount?: number
  steps?: AgentProcessStep[]
  /** Earlier assistant messages in the turn; rendered in the collapsible process panel. */
  processNotes?: string[]
  images?: UploadedReplyImage[]
  groupFollowUps?: FollowUpButtonContext
  stopContext?: StopButtonContext
  workspaceSwitcher?: WorkspaceSwitcherContext
  /** Extra Card 2.0 elements appended by plugins via `beforeBuildCard`. */
  extraElements?: Record<string, unknown>[]
}

/**
 * Builds a Feishu Card JSON 2.0 payload supporting CardKit typewriter streaming,
 * collapsible tool execution panel, uploaded images, and quick follow-up buttons.
 */
export function buildReplyCard(params: ReplyCardOptions): string {
  const elements: Record<string, unknown>[] = []

  // Context banners (voice ASR transcript or merge_forward summary count)
  const metaNotes: string[] = []
  if (params.voiceTranscript) {
    metaNotes.push(`> 🎙️ **语音识别**：「${params.voiceTranscript}」`)
  }
  if (params.mergedCount && params.mergedCount > 0) {
    metaNotes.push(`> 📚 **已解析合并转发记录**：共 ${params.mergedCount} 条群聊消息`)
  }
  if (metaNotes.length > 0) {
    elements.push({
      tag: 'markdown',
      content: metaNotes.join('\n')
    })
  }

  // Collapsible execution trace panel (Card JSON 2.0 `collapsible_panel`).
  // Earlier assistant messages are process, not the final answer; they live
  // here instead of being spliced into the user-facing body.
  const steps = params.steps ?? []
  const notes = params.processNotes ?? []
  if (steps.length > 0 || notes.length > 0) {
    const completedCount = steps.filter(
      (s) => s.state === 'completed' || s.state === 'done'
    ).length
    const summaryParts: string[] = []
    if (steps.length > 0) summaryParts.push(`${completedCount}/${steps.length} 步`)
    if (notes.length > 0) summaryParts.push(`${notes.length} 条过程`)
    const processElements: Record<string, unknown>[] = []
    if (notes.length > 0) {
      processElements.push({
        tag: 'markdown',
        element_id: 'process_notes_md',
        content: truncateCardText(formatProcessNotes(notes))
      })
    }
    if (steps.length > 0) {
      processElements.push({
        tag: 'markdown',
        element_id: 'steps_md',
        content: formatStepsMarkdown(steps)
      })
    }
    elements.push({
      tag: 'collapsible_panel',
      element_id: 'steps_panel',
      expanded: false,
      header: {
        title: {
          tag: 'plain_text',
          content: `⚡️ 执行过程（${summaryParts.join(' · ')}）`
        }
      },
      border: {
        color: 'grey',
        corner_radius: '6px'
      },
      vertical_spacing: '6px',
      padding: '8px 12px 8px 12px',
      elements: processElements
    })
  }

  const trailingElements: Record<string, unknown>[] = []

  // Agent outbound images
  if (params.images && params.images.length > 0) {
    for (const img of params.images) {
      trailingElements.push({
        tag: 'img',
        img_key: img.imageKey,
        alt: {
          tag: 'plain_text',
          content: img.alt || 'Image'
        },
        preview: true
      })
    }
  }

  // Group / Topic quick follow-up buttons (P2P uses native `pushFollowUp` bubbles instead)
  if (
    params.groupFollowUps &&
    params.groupFollowUps.suggestions.length > 0 &&
    params.status === 'done'
  ) {
    const gf = params.groupFollowUps
    trailingElements.push({
      tag: 'column_set',
      flex_mode: 'flow',
      horizontal_spacing: '8px',
      columns: gf.suggestions.slice(0, 3).map((prompt) => ({
        tag: 'column',
        width: 'auto',
        elements: [
          {
            tag: 'button',
            text: { tag: 'plain_text', content: prompt },
            type: 'default',
            size: 'small',
            behaviors: [
              {
                type: 'callback',
                value: {
                  action: 'followup',
                  ...(gf.topicCursor ? { topicCursor: gf.topicCursor } : {}),
                  botId: gf.botId,
                  chatId: gf.chatId,
                  chatType: gf.chatType,
                  ...(gf.threadId ? { threadId: gf.threadId } : {}),
                  prompt
                }
              }
            ]
          }
        ]
      }))
    })
  }

  // Inline stop button for active streaming/thinking cards (removed on finalize)
  if (params.status === 'streaming' && params.stopContext) {
    trailingElements.push({
      tag: 'column_set',
      flex_mode: 'flow',
      horizontal_spacing: '8px',
      columns: [
        {
          tag: 'column',
          width: 'auto',
          elements: [
            {
              tag: 'button',
              text: { tag: 'plain_text', content: '🛑 停止' },
              type: 'danger',
              size: 'small',
              behaviors: [
                {
                  type: 'callback',
                  value: {
                    action: 'fab_stop_task',
                    botId: params.stopContext.botId,
                    sessionKey: params.stopContext.sessionKey
                  }
                }
              ]
            }
          ]
        }
      ]
    })
  }

  // Interactive workspace switcher dropdown (used on status cards)
  if (params.workspaceSwitcher && params.workspaceSwitcher.workspaces.length > 0) {
    const wsCtx = params.workspaceSwitcher
    trailingElements.push({
      tag: 'select_static',
      placeholder: { tag: 'plain_text', content: '切换绑定的 Orca 工作区…' },
      ...(wsCtx.currentWorkspaceId ? { initial_option: wsCtx.currentWorkspaceId } : {}),
      options: wsCtx.workspaces.slice(0, 50).map((ws) => ({
        text: { tag: 'plain_text', content: ws.label },
        value: ws.id
      })),
      behaviors: [
        {
          type: 'callback',
          value: {
            action: 'fab_switch_workspace',
            botId: wsCtx.botId
          }
        }
      ]
    })
  }

  if (params.extraElements && params.extraElements.length > 0) {
    for (const el of params.extraElements) {
      if (el && typeof el === 'object' && !Array.isArray(el)) {
        trailingElements.push(el)
      }
    }
  }

  if (params.footer) {
    trailingElements.push({
      tag: 'markdown',
      content: `<font color='grey'>${params.footer}</font>`
    })
  }

  const config: Record<string, unknown> = {
    wide_screen_mode: true,
    update_multi: true
  }
  if (params.streamingMode !== undefined) {
    config.streaming_mode = params.streamingMode
  }

  const header =
    params.hideHeader === false
      ? {
          template:
            params.status === 'error'
              ? 'red'
              : params.status === 'cancelled'
                ? 'grey'
                : params.status === 'streaming'
                  ? 'blue'
                  : 'green',
          title: { tag: 'plain_text', content: params.title }
        }
      : undefined

  const rawBody = params.body || '…'
  const smartFold =
    params.status === 'done' && !params.streamingMode ? splitSmartFoldBody(rawBody) : null

  const renderCard = (bodyContent: string): Record<string, unknown> => {
    const cardElements: Record<string, unknown>[] = [...elements]
    if (smartFold && bodyContent === ensureBalancedFences(rawBody)) {
      cardElements.push({
        tag: 'markdown',
        element_id: 'main_md',
        content: smartFold.preview
      })
      cardElements.push({
        tag: 'collapsible_panel',
        element_id: 'more_content_panel',
        expanded: false,
        header: {
          title: {
            tag: 'plain_text',
            content: `展开剩余内容（约 ${smartFold.rest.length} 字）`
          }
        },
        border: { color: 'grey', corner_radius: '6px' },
        vertical_spacing: '6px',
        padding: '8px 12px 8px 12px',
        elements: [{ tag: 'markdown', content: smartFold.rest }]
      })
    } else {
      cardElements.push({
        tag: 'markdown',
        element_id: 'main_md',
        content: bodyContent
      })
    }
    cardElements.push(...trailingElements)
    return {
      schema: '2.0',
      config,
      ...(header ? { header } : {}),
      body: {
        elements: cardElements
      }
    }
  }

  return fitCardJsonString(rawBody, renderCard)
}

type OrcaOutcome = NonNullable<OrcaAgentStatusChangedEvent['mainAgent']>['outcome']

function completionNotice(outcome: OrcaOutcome) {
  switch (outcome) {
    case 'success':
      return { template: 'green', icon: '✅', title: '任务已完成', text: '已完成执行，可直接发消息继续。' }
    case 'failure':
      return { template: 'red', icon: '❌', title: '任务执行失败', text: '执行失败，请在 Orca 中查看原因。' }
    case 'cancellation':
      return { template: 'grey', icon: '⏹️', title: '任务已取消', text: '任务已取消。' }
    case 'interruption':
      return { template: 'grey', icon: '⏸️', title: '任务已中断', text: '任务已中断，请在 Orca 中查看详情。' }
    case 'superseded':
      return { template: 'grey', icon: '↪️', title: '任务已被取代', text: '本次任务已被新任务取代。' }
    default:
      return { template: 'grey', icon: '❔', title: '任务结果未确认', text: '执行结果未确认，请在 Orca 中查看详情。' }
  }
}

export function buildProactiveAlertCard(params: {
  botName: string
  status: 'blocked' | 'waiting' | 'done'
  sessionId: string
  outcome?: OrcaOutcome
  taskTitle?: string
  hideHeader?: boolean
}): string {
  const notice = params.status === 'done'
    ? completionNotice(params.outcome)
    : {
        template: 'orange', icon: '⚠️', title: '智能体等待介入',
        text: `当前处于 **${params.status}** 状态，等待你在 Orca 中介入或确认。`
      }
  const header =
    params.hideHeader === false
      ? {
          template: notice.template,
          title: {
            tag: 'plain_text',
            content: `${notice.icon} ${params.botName} · Orca ${notice.title}`
          }
        }
      : undefined
  const title = params.taskTitle?.trim()
  const summary = `${title ? `**${title}** ` : ''}（会话 \`${params.sessionId.slice(0, 8)}\`）${notice.text}`

  return fitCardJsonString(summary, (content) => ({
    schema: '2.0',
    config: {
      wide_screen_mode: true,
      update_multi: true
    },
    ...(header ? { header } : {}),
    body: { elements: [{ tag: 'markdown', content }] }
  }))
}

export function buildConfirmCard(params: {
  model?: string
  workspaceName?: string
  cwd: string
  promptPreview: string
  token: string
  botId: string
  /** false hides the workspace path and model line. */
  showWorkspace?: boolean
  resolved?: 'approved' | 'rejected' | 'expired'
}): string {
  const elements: Record<string, unknown>[] = []
  if (params.showWorkspace !== false) {
    const location = params.cwd || params.workspaceName || '(default)'
    const meta = [`\`${location}\``]
    if (params.model?.trim()) meta.push(`\`${params.model.trim()}\``)
    elements.push({ tag: 'markdown', content: meta.join('  ·  ') })
  }
  elements.push({ tag: 'markdown', content: params.promptPreview || '（空任务）' })

  if (!params.resolved) {
    elements.push({
      tag: 'action',
      actions: [
        {
          tag: 'button',
          text: { tag: 'plain_text', content: '确认执行' },
          type: 'primary',
          value: { action: 'approve', token: params.token, botId: params.botId }
        },
        {
          tag: 'button',
          text: { tag: 'plain_text', content: '取消' },
          type: 'danger',
          value: { action: 'reject', token: params.token, botId: params.botId }
        }
      ]
    })
  } else {
    const statusText =
      params.resolved === 'approved'
        ? '✅ 已批准'
        : params.resolved === 'rejected'
          ? '🚫 已取消'
          : '⌛ 已过期'
    elements.push({
      tag: 'note',
      elements: [{ tag: 'plain_text', content: statusText }]
    })
  }

  return JSON.stringify({
    config: { wide_screen_mode: true, update_multi: true },
    elements
  })
}

/**
 * Retries Feishu API calls on rate limit (99991400 / HTTP 429) with exponential backoff.
 */
async function withFeishuRetry<T>(fn: () => Promise<T>, maxAttempts = 4): Promise<T> {
  let attempt = 0
  while (true) {
    try {
      return await fn()
    } catch (err) {
      attempt += 1
      const msg = err instanceof Error ? err.message : String(err)
      const isRateLimit =
        msg.includes('99991400') || msg.includes('429') || msg.includes('frequency')
      if (isRateLimit && attempt < maxAttempts) {
        await sleep(500 * Math.pow(2, attempt - 1))
        continue
      }
      throw err
    }
  }
}

export async function sendTextReply(
  client: Lark.Client,
  params: { chatId: string; replyToMessageId?: string; replyInThread?: boolean; text: string; uuid?: string }
): Promise<string | undefined> {
  const content = JSON.stringify({ text: params.text.replace(/@_all\b/gi, '').replace(/@all\b/gi, '') })
  if (params.replyToMessageId) {
    const res = await withFeishuRetry(() =>
      client.im.v1.message.reply({
        path: { message_id: params.replyToMessageId! },
        data: {
          msg_type: 'text',
          content,
          ...(params.replyInThread ? { reply_in_thread: true } : {})
        }
      })
    )
    return res?.data?.message_id
  }
  const res = await withFeishuRetry(() =>
    client.im.v1.message.create({
      params: { receive_id_type: 'chat_id' },
      data: { receive_id: params.chatId, msg_type: 'text', content, ...(params.uuid ? { uuid: params.uuid } : {}) }
    })
  )
  return res?.data?.message_id
}

export async function sendCardReply(
  client: Lark.Client,
  params: { chatId: string; replyToMessageId?: string; replyInThread?: boolean; cardJson: string; uuid?: string }
): Promise<string | undefined> {
  if (params.replyToMessageId) {
    const res = await withFeishuRetry(() =>
      client.im.v1.message.reply({
        path: { message_id: params.replyToMessageId! },
        data: {
          msg_type: 'interactive',
          content: params.cardJson,
          ...(params.uuid ? { uuid: params.uuid } : {}),
          ...(params.replyInThread ? { reply_in_thread: true } : {})
        }
      })
    )
    return res?.data?.message_id
  }
  const res = await withFeishuRetry(() =>
    client.im.v1.message.create({
      params: { receive_id_type: 'chat_id' },
      data: { receive_id: params.chatId, msg_type: 'interactive', content: params.cardJson,
        ...(params.uuid ? { uuid: params.uuid } : {}) }
    })
  )
  return res?.data?.message_id
}

export async function patchCardMessage(
  client: Lark.Client,
  messageId: string,
  cardJson: string
): Promise<void> {
  await withFeishuRetry(() =>
    client.im.v1.message.patch({
      path: { message_id: messageId },
      data: { content: cardJson }
    })
  )
}

/**
 * Sends a clean borderless Feishu rich-text (`post`) bubble with native `md` Markdown rendering
 * and inline `img` blocks (no card header or border).
 */
export async function sendMarkdownBubbleReply(
  client: Lark.Client,
  params: {
    chatId: string
    replyToMessageId?: string
    replyInThread?: boolean
    markdown: string
    voiceTranscript?: string
    mergedCount?: number
    images?: UploadedReplyImage[]
  }
): Promise<string | undefined> {
  const prefixLines: string[] = []
  if (params.voiceTranscript) {
    prefixLines.push(`> 🎙️ 语音识别：「${params.voiceTranscript}」`)
  }
  if (params.mergedCount && params.mergedCount > 0) {
    prefixLines.push(`> 📚 已解析合并转发记录：共 ${params.mergedCount} 条消息`)
  }
  const fullMd = [...prefixLines, truncateCardText((params.markdown || '…').replace(/@_all\b/gi, '').replace(/@all\b/gi, ''))].join('\n\n')

  const paragraphs: Array<Array<Record<string, unknown>>> = [[{ tag: 'md', text: fullMd }]]
  for (const img of params.images ?? []) {
    paragraphs.push([{ tag: 'img', image_key: img.imageKey }])
  }

  const content = JSON.stringify({
    zh_cn: {
      content: paragraphs
    }
  })

  if (params.replyToMessageId) {
    const res = await withFeishuRetry(() =>
      client.im.v1.message.reply({
        path: { message_id: params.replyToMessageId! },
        data: {
          msg_type: 'post',
          content,
          ...(params.replyInThread ? { reply_in_thread: true } : {})
        }
      })
    )
    return res?.data?.message_id
  }
  const res = await withFeishuRetry(() =>
    client.im.v1.message.create({
      params: { receive_id_type: 'chat_id' },
      data: { receive_id: params.chatId, msg_type: 'post', content }
    })
  )
  return res?.data?.message_id
}

function markdownToPlainText(md: string): string {
  return md
    .replace(/```[\w-]*\n?([\s\S]*?)```/g, (_, code: string) => code.trim())
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\(([^)\n]+)\)/g, '$1')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '$1 ($2)')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/^>\s?/gm, '')
    .trim()
}

/**
 * Sends a plain-text chat bubble (`msg_type: 'text'`) plus any uploaded images (`msg_type: 'image'`).
 */
export async function sendPlainTextBubbleReply(
  client: Lark.Client,
  params: {
    chatId: string
    replyToMessageId?: string
    replyInThread?: boolean
    text: string
    voiceTranscript?: string
    images?: UploadedReplyImage[]
  }
): Promise<string | undefined> {
  const plain = markdownToPlainText(params.text.replace(/@_all\b/gi, '').replace(/@all\b/gi, ''))
  const fullText = params.voiceTranscript
    ? `🎙️ 语音识别：「${params.voiceTranscript}」\n\n${plain}`
    : plain

  let lastMsgId = await sendTextReply(client, {
    chatId: params.chatId,
    replyToMessageId: params.replyToMessageId,
    replyInThread: params.replyInThread,
    text: truncateCardText(fullText || '…')
  })

  // Return the truly latest message id: Feishu only accepts quick-reply
  // bubbles on the newest bot message, so a trailing image must win.
  for (const img of params.images ?? []) {
    const imgContent = JSON.stringify({ image_key: img.imageKey })
    if (params.replyToMessageId) {
      const res = await withFeishuRetry(() =>
        client.im.v1.message.reply({
          path: { message_id: params.replyToMessageId! },
          data: {
            msg_type: 'image',
            content: imgContent,
            ...(params.replyInThread ? { reply_in_thread: true } : {})
          }
        })
      )
      if (res?.data?.message_id) lastMsgId = res.data.message_id
    } else {
      const res = await withFeishuRetry(() =>
        client.im.v1.message.create({
          params: { receive_id_type: 'chat_id' },
          data: { receive_id: params.chatId, msg_type: 'image', content: imgContent }
        })
      )
      if (res?.data?.message_id) lastMsgId = res.data.message_id
    }
  }

  return lastMsgId
}

/**
 * Manages a live Feishu CardKit 2.0 streaming session (`cardkit.v1.card.create` +
 * `cardElement.content` typewriter updates + `card.update` finalization), with automatic
 * fallback to `im.v1.message.patch` when `cardkit:card:write` is not granted on the app.
 */
export class StreamingCardSession {
  private readonly client: Lark.Client
  private readonly logs: LogStore
  private readonly botId: string
  private cardId?: string
  private messageId?: string
  private sessionKey?: string
  private readonly hideHeader: boolean
  private seq = 0
  private chain: Promise<void> = Promise.resolve()
  private lastStreamAt = 0
  private closed = false

  constructor(params: { client: Lark.Client; logs: LogStore; botId: string; hideHeader?: boolean }) {
    this.client = params.client
    this.logs = params.logs
    this.botId = params.botId
    this.hideHeader = params.hideHeader !== false
  }

  get sentMessageId(): string | undefined {
    return this.messageId
  }

  get cardRef(): { cardId?: string; messageId?: string } {
    return {
      ...(this.cardId ? { cardId: this.cardId } : {}),
      ...(this.messageId ? { messageId: this.messageId } : {})
    }
  }

  static resume(
    params: { client: Lark.Client; logs: LogStore; botId: string; sessionKey?: string; hideHeader?: boolean },
    ref: { cardId?: string; messageId?: string }
  ): StreamingCardSession {
    const session = new StreamingCardSession(params)
    session.cardId = ref.cardId
    session.messageId = ref.messageId
    session.sessionKey = params.sessionKey
    session.seq = 1_000_000
    return session
  }

  async start(params: {
    chatId: string
    replyToMessageId?: string
    replyInThread?: boolean
    title: string
    initialBody: string
    footer?: string
    voiceTranscript?: string
    mergedCount?: number
    sessionKey?: string
  }): Promise<string | undefined> {
    this.sessionKey = params.sessionKey
    const stopContext = this.sessionKey
      ? { botId: this.botId, sessionKey: this.sessionKey }
      : undefined
    const initialJson = buildReplyCard({
      title: params.title,
      body: params.initialBody,
      status: 'streaming',
      streamingMode: true,
      hideHeader: this.hideHeader,
      footer: params.footer,
      voiceTranscript: params.voiceTranscript,
      mergedCount: params.mergedCount,
      stopContext
    })

    // Try CardKit 2.0 entity creation first for native typewriter streaming
    try {
      const cardRes = await this.client.cardkit.v1.card.create({
        data: {
          type: 'card_json',
          data: initialJson
        }
      })
      const createdCardId = cardRes?.data?.card_id
      if (createdCardId) {
        this.cardId = createdCardId
        const refContent = JSON.stringify({
          type: 'card',
          data: { card_id: createdCardId }
        })
        this.messageId = await sendCardReply(this.client, {
          chatId: params.chatId,
          replyToMessageId: params.replyToMessageId,
          replyInThread: params.replyInThread,
          cardJson: refContent
        })
        return this.messageId
      }
    } catch (err) {
      this.logs.info(
        'feishu',
        `CardKit 2.0 unavailable (${err instanceof Error ? err.message : String(err)}); using standard card patch`,
        this.botId
      )
    }

    // Fallback: send standard interactive Card 2.0 directly
    const fallbackJson = buildReplyCard({
      title: params.title,
      body: params.initialBody,
      status: 'streaming',
      hideHeader: this.hideHeader,
      footer: params.footer,
      voiceTranscript: params.voiceTranscript,
      mergedCount: params.mergedCount,
      stopContext
    })
    this.messageId = await sendCardReply(this.client, {
      chatId: params.chatId,
      replyToMessageId: params.replyToMessageId,
      replyInThread: params.replyInThread,
      cardJson: fallbackJson
    })
    return this.messageId
  }

  pushStreamUpdate(params: {
    title: string
    text: string
    steps: AgentProcessStep[]
    notes?: string[]
    waitingForInput?: boolean
    footer?: string
    voiceTranscript?: string
    mergedCount?: number
  }): void {
    if (this.closed) return
    const now = Date.now()
    const minInterval = this.cardId ? 260 : 850
    if (now - this.lastStreamAt < minInterval && !params.waitingForInput) {
      return
    }
    this.lastStreamAt = now

    let liveContent = stripStreamingFollowUps(params.text)
    if (!liveContent) {
      if (params.steps.length > 0) {
        const latest = params.steps[params.steps.length - 1]!
        liveContent = `⏳ 正在执行工具 \`${latest.name}\`（已完成 ${params.steps.filter((s) => s.state === 'completed' || s.state === 'done').length}/${params.steps.length} 步）…`
      } else {
        liveContent = '正在调度 Orca 智能体…'
      }
    }
    if (params.waitingForInput) {
      liveContent = `${liveContent}\n\n⏳ *(智能体正在等待 Orca 窗口内确认或输入…)*`
    }

    const contentToStream = truncateCardText(liveContent)

    this.chain = this.chain
      .then(async () => {
        if (this.closed) return
        if (this.cardId) {
          this.seq += 1
          const currentSeq = this.seq
          await this.client.cardkit.v1.cardElement.content({
            path: { card_id: this.cardId, element_id: 'main_md' },
            data: {
              content: contentToStream,
              sequence: currentSeq
            }
          })
        } else if (this.messageId) {
          await patchCardMessage(
            this.client,
            this.messageId,
            buildReplyCard({
              title: params.title,
              body: contentToStream,
              status: 'streaming',
              hideHeader: this.hideHeader,
              footer: params.footer,
              voiceTranscript: params.voiceTranscript,
              mergedCount: params.mergedCount,
              steps: params.steps,
              processNotes: params.notes,
              ...(this.sessionKey
                ? { stopContext: { botId: this.botId, sessionKey: this.sessionKey } }
                : {})
            })
          )
        }
      })
      .catch(() => undefined)
  }

  async finalize(options: ReplyCardOptions): Promise<string | undefined> {
    this.closed = true
    await this.chain.catch(() => undefined)

    const finalJson = buildReplyCard({
      ...options,
      hideHeader: options.hideHeader ?? this.hideHeader,
      streamingMode: false
    })

    if (this.cardId) {
      try {
        this.seq += 1
        await withFeishuRetry(() =>
          this.client.cardkit.v1.card.update({
            path: { card_id: this.cardId! },
            data: {
              card: {
                type: 'card_json',
                data: finalJson
              },
              sequence: this.seq
            }
          })
        )
        return this.messageId
      } catch (err) {
        this.logs.warn(
          'feishu',
          `CardKit finalize failed (${String(err)}), attempting message.patch fallback`,
          this.botId
        )
      }
    }

    if (this.messageId) {
      await patchCardMessage(this.client, this.messageId, finalJson)
    }
    return this.messageId
  }
}
