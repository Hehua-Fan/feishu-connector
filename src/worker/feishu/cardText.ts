/**
 * Read-only extraction of the visible text of a Feishu interactive card.
 *
 * Supported shapes:
 * - Card JSON 1.0: `header.title` + `elements` (including `i18n_elements`).
 * - Card JSON 2.0: `schema: "2.0"` + `body.elements`.
 * - API / template wrappers (`type: "template"`, `data`, `card`) and flat
 *   simplified objects (`title` + `content` / `text` / `markdown`).
 *
 * Only visible title, body text and visible links are returned. Callback
 * payloads (`value`, `behaviors`, `callback`), form values, template
 * variables, credentials and other hidden data are never read.
 */

type JsonObject = Record<string, unknown>

export interface ExtractedCardButton {
  /** Visible button label. */
  label: string
  /** HTTP(S) target carried by this button, or `''` when none is visible. */
  url: string
}

export interface ExtractedCardText {
  /** Visible card title, if any. */
  title: string
  /** Visible body text, flattened and normalized. */
  body: string
  /** `title` and `body` joined with a newline, clipped to the requested budget. */
  text: string
  /** True when the visible text exceeded the requested character budget. */
  truncated: boolean
  /** Buttons in document order; each entry keeps only its own target. */
  buttons: ExtractedCardButton[]
}

export const MAX_DIRECT_CARD_TEXT_CHARS = 4000
export const MAX_MERGED_CARD_TEXT_CHARS = 4000
export const MAX_QUOTED_CARD_TEXT_CHARS = 2000

const DEFAULT_MAX_CARD_TEXT_CHARS = MAX_DIRECT_CARD_TEXT_CHARS
const MAX_TRAVERSAL_DEPTH = 12

/**
 * Components that do not contribute visible static text, or that hold values
 * we must not read (form inputs, callback data). Their whole subtree is skipped.
 */
const SKIP_TAGS = new Set([
  'form',
  'input',
  'text_area',
  'select_static',
  'multi_select_static',
  'select_person',
  'multi_select_person',
  'select_img',
  'date_picker',
  'picker_time',
  'picker_datetime',
  'checker',
  'overflow',
  'chart',
  'img',
  'image',
  'hr',
  'audio',
  'video',
  'media',
  'fallback'
])

function isObject(value: unknown): value is JsonObject {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function emptyResult(): ExtractedCardText {
  return { title: '', body: '', text: '', truncated: false, buttons: [] }
}

function readContentOnly(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (!isObject(value)) return ''
  return asString(value.content) || asString(value.text)
}

/** Reads a visible text object (`content` plus an optional visible `href`). */
function readInlineText(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) {
    return value
      .map((item) => readInlineText(item))
      .filter(Boolean)
      .join(' ')
  }
  if (!isObject(value)) return ''

  const content = asString(value.content)
  const href = asString(value.href)
  if (content) {
    return href && !content.includes(href) ? `${content} (${href})` : content
  }
  const text = readContentOnly(value.text)
  if (text) return text
  return asString(value.name) || asString(value.user_name)
}

/**
 * Accepts only absolute HTTP(S) URLs. Scheme-relative values, `lark://`
 * placeholders, `javascript:` and other schemes are not visible targets and
 * are dropped instead of being reported as a button link.
 */
function asHttpUrl(value: unknown): string {
  const raw = asString(value)
  if (!raw) return ''
  try {
    const parsed = new URL(raw)
    const protocol = parsed.protocol.toLowerCase()
    if (protocol === 'http:' || protocol === 'https:') return raw
  } catch {
    // Not an absolute URL.
  }
  return ''
}

const OPEN_URL_TARGET_KEYS = ['default_url', 'pc_url', 'ios_url', 'android_url'] as const
const MULTI_URL_TARGET_KEYS = ['url', 'pc_url', 'ios_url', 'android_url'] as const

/**
 * Card JSON 2.0 stores button links in `behaviors` entries of type `open_url`.
 * Callback behaviors carry hidden payloads and are deliberately ignored.
 */
function readOpenUrlBehavior(node: JsonObject): string {
  const raw = node.behaviors
  const behaviors = Array.isArray(raw) ? raw : isObject(raw) ? [raw] : []
  for (const behavior of behaviors) {
    if (!isObject(behavior) || behavior.type !== 'open_url') continue
    for (const key of OPEN_URL_TARGET_KEYS) {
      const url = asHttpUrl(behavior[key])
      if (url) return url
    }
  }
  return ''
}

/**
 * Visible HTTP(S) link of a button. 2.0 `behaviors.open_url` is checked first
 * (default_url, then platform fallbacks), then the legacy 1.0 `url` /
 * `multi_url` fields. Callback payloads are deliberately not inspected.
 */
function readVisibleUrl(node: JsonObject): string {
  const behaviorUrl = readOpenUrlBehavior(node)
  if (behaviorUrl) return behaviorUrl

  const direct = asHttpUrl(node.url)
  if (direct) return direct
  if (isObject(node.multi_url)) {
    for (const key of MULTI_URL_TARGET_KEYS) {
      const url = asHttpUrl(node.multi_url[key])
      if (url) return url
    }
  }
  return ''
}

function pushFragment(out: string[], value: string): void {
  const cleaned = value
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim()
  if (cleaned) out.push(cleaned)
}

interface CollectContext {
  fragments: string[]
  buttons: ExtractedCardButton[]
}

function collectFields(value: unknown, ctx: CollectContext, depth: number): void {
  if (!Array.isArray(value)) return
  for (const field of value) {
    if (!isObject(field)) continue
    const tag = asString(field.tag)
    if (tag && SKIP_TAGS.has(tag)) continue
    pushFragment(ctx.fragments, readInlineText(field.text))
  }
  void depth
}

function readCell(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) {
    return value
      .map((item) => readCell(item))
      .filter(Boolean)
      .join(' ')
  }
  if (!isObject(value)) return ''
  return readInlineText(value.text ?? value.content ?? value.name ?? value)
}

function collectTable(node: JsonObject, ctx: CollectContext): void {
  const columns = Array.isArray(node.columns) ? node.columns : []
  const rows = Array.isArray(node.rows) ? node.rows : []

  const headers = columns.map((column) => {
    if (!isObject(column)) return ''
    return asString(column.display_name) || asString(column.name)
  })
  if (rows.length > 0 && headers.some(Boolean)) {
    pushFragment(ctx.fragments, headers.filter(Boolean).join(' | '))
  }

  for (const row of rows) {
    if (Array.isArray(row)) {
      pushFragment(ctx.fragments, row.map((cell) => readCell(cell)).filter(Boolean).join(' | '))
      continue
    }
    if (!isObject(row)) continue
    const cells =
      columns.length > 0
        ? columns.map((column) => (isObject(column) ? readCell(row[asString(column.name)]) : ''))
        : Object.values(row).map((cell) => readCell(cell))
    pushFragment(ctx.fragments, cells.filter(Boolean).join(' | '))
  }
}

function collectNode(value: unknown, ctx: CollectContext, depth: number): void {
  if (depth > MAX_TRAVERSAL_DEPTH) return
  if (Array.isArray(value)) {
    for (const item of value) collectNode(item, ctx, depth + 1)
    return
  }
  if (!isObject(value)) return

  const tag = asString(value.tag)
  if (tag && SKIP_TAGS.has(tag)) return

  switch (tag) {
    case 'markdown':
    case 'plain_text':
    case 'lark_md':
    case 'text':
      pushFragment(ctx.fragments, readInlineText(value))
      return
    case 'div':
      pushFragment(ctx.fragments, readInlineText(value.text))
      collectFields(value.fields, ctx, depth + 1)
      if (value.extra) collectNode(value.extra, ctx, depth + 1)
      return
    case 'fields':
      collectFields(value.fields, ctx, depth + 1)
      return
    case 'note':
      collectNode(value.elements, ctx, depth + 1)
      return
    case 'action':
      collectNode(value.actions, ctx, depth + 1)
      return
    case 'button': {
      const label = readInlineText(value.text)
      const url = readVisibleUrl(value)
      ctx.buttons.push({ label, url })
      const text = url && !label.includes(url) ? `${label}${label ? ' ' : ''}(${url})` : label
      pushFragment(ctx.fragments, text)
      return
    }
    case 'column_set':
      collectNode(value.columns, ctx, depth + 1)
      return
    case 'column':
    case 'interactive_container':
    case 'grid':
      collectNode(value.elements, ctx, depth + 1)
      return
    case 'collapsible_panel':
      if (isObject(value.header)) pushFragment(ctx.fragments, readInlineText(value.header.title))
      collectNode(value.elements, ctx, depth + 1)
      return
    case 'table':
      collectTable(value, ctx)
      return
    case 'at': {
      const name = asString(value.name) || asString(value.user_name)
      if (name) pushFragment(ctx.fragments, `@${name}`)
      return
    }
    case 'person':
    case 'person_list': {
      const name = asString(value.name) || asString(value.user_name)
      if (name) pushFragment(ctx.fragments, name)
      return
    }
    default:
      // Unknown layout-ish nodes: only follow explicit layout containers. Do
      // not walk arbitrary fields, which could expose hidden values.
      if (Array.isArray(value.elements)) collectNode(value.elements, ctx, depth + 1)
      return
  }
}

function looksLikeCard(value: JsonObject): boolean {
  return Boolean(
    value.header ||
      value.elements ||
      value.body ||
      value.i18n_elements ||
      typeof value.title === 'string' ||
      typeof value.content === 'string'
  )
}

function unwrapCard(input: unknown, depth = 0): JsonObject | undefined {
  if (!isObject(input) || depth > 4) return isObject(input) ? input : undefined

  // Template wrapper: `{ type: 'template', data: { ... } }`. Template
  // variables are intentionally not rendered or read.
  if (input.type === 'template' || input.template_id) {
    if (isObject(input.data)) {
      return isObject(input.data.card)
        ? unwrapCard(input.data.card, depth + 1)
        : unwrapCard(input.data, depth + 1)
    }
    return undefined
  }

  if (isObject(input.card)) return unwrapCard(input.card, depth + 1)
  if (isObject(input.data) && looksLikeCard(input.data)) {
    return unwrapCard(input.data, depth + 1)
  }

  // Some payloads double-encode the card JSON inside `content`.
  if (typeof input.content === 'string') {
    const content = input.content.trim()
    if (content.startsWith('{')) {
      try {
        return unwrapCard(JSON.parse(content), depth + 1)
      } catch {
        // Not JSON; fall through and read it as plain visible text.
      }
    }
  }

  return input
}

function pickLocale(map: JsonObject): unknown {
  for (const key of ['zh_cn', 'en_us', 'zh_hk', 'ja_jp']) {
    if (key in map) return map[key]
  }
  return Object.values(map)[0]
}

function readTitle(card: JsonObject): string {
  if (isObject(card.header)) {
    const title = readContentOnly(card.header.title)
    if (title) return title
  }
  if (isObject(card.i18n_header)) {
    const locale = pickLocale(card.i18n_header)
    if (isObject(locale)) {
      const title = readContentOnly(locale.title)
      if (title) return title
    }
  }
  return readContentOnly(card.title)
}

function readBody(card: JsonObject, ctx: CollectContext): string {
  const body = isObject(card.body) ? card.body : undefined

  if (body && Array.isArray(body.elements) && body.elements.length > 0) {
    collectNode(body.elements, ctx, 0)
  } else if (Array.isArray(card.elements) && card.elements.length > 0) {
    collectNode(card.elements, ctx, 0)
  } else if (isObject(card.i18n_elements)) {
    const locale = pickLocale(card.i18n_elements)
    if (Array.isArray(locale)) collectNode(locale, ctx, 0)
  }

  if (ctx.fragments.length === 0) {
    // Flat / simplified payloads.
    for (const key of ['content', 'text', 'markdown'] as const) {
      const value = card[key]
      if (typeof value === 'string' && value.trim() && !value.trim().startsWith('{')) {
        pushFragment(ctx.fragments, value)
      }
    }
  }

  return ctx.fragments
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function clip(value: string, budget: number): { value: string; truncated: boolean } {
  if (budget <= 0) return { value: '', truncated: value.length > 0 }
  if (value.length <= budget) return { value, truncated: false }
  return { value: budget > 1 ? `${value.slice(0, budget - 1)}…` : '', truncated: true }
}

/**
 * Extracts visible title, body and links from a Feishu interactive card.
 * Returns an empty result when the payload carries no readable visible text.
 */
export function extractInteractiveCardText(
  content: string | JsonObject | undefined,
  options: { maxChars?: number } = {}
): ExtractedCardText {
  const maxChars =
    typeof options.maxChars === 'number' && Number.isFinite(options.maxChars) && options.maxChars > 0
      ? Math.floor(options.maxChars)
      : DEFAULT_MAX_CARD_TEXT_CHARS

  let parsed: unknown = content
  if (typeof content === 'string') {
    const trimmed = content.trim()
    if (!trimmed) return emptyResult()
    try {
      parsed = JSON.parse(trimmed)
    } catch {
      return emptyResult()
    }
  }

  const card = unwrapCard(parsed)
  if (!card) return emptyResult()

  const ctx: CollectContext = { fragments: [], buttons: [] }
  const rawBody = readBody(card, ctx)

  const titleClip = clip(readTitle(card), maxChars)
  const title = titleClip.value
  const bodyBudget = Math.max(0, maxChars - (title ? title.length + 1 : 0))
  const bodyClip = clip(rawBody, bodyBudget)
  const body = bodyClip.value

  return {
    title,
    body,
    text: [title, body].filter(Boolean).join('\n'),
    truncated: titleClip.truncated || bodyClip.truncated,
    buttons: ctx.buttons
  }
}
