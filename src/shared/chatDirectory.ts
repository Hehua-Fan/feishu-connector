import type {
  ChatDirectoryEntry,
  ChatDirectoryPage,
  ChatDirectoryStatus
} from './types'

/**
 * The only chat ids this feature will ever write into a draft are the ones the
 * Feishu API actually returned. `oc_` plus an opaque suffix is the documented
 * shape; whitespace, display names and fabricated values are rejected.
 */
const VERIFIABLE_CHAT_ID_RE = /^oc_[A-Za-z0-9_-]{1,128}$/

export const DEFAULT_CHAT_DIRECTORY_PAGE_SIZE = 10
export const MAX_CHAT_DIRECTORY_PAGE_SIZE = 50
/** Bounded scan so a huge tenant cannot turn one click into unbounded requests. */
export const MAX_CHAT_DIRECTORY_PAGES = 10
export const CHAT_DIRECTORY_FETCH_PAGE_SIZE = 100

export interface RawChatListEntry {
  chat_id?: string
  avatar?: string
  name?: string
  description?: string
  chat_mode?: string
  chat_status?: string
  external?: boolean
  owner_id?: string
  tenant_key?: string
}

export function isVerifiableChatId(value: unknown): value is string {
  return typeof value === 'string' && VERIFIABLE_CHAT_ID_RE.test(value.trim())
}

function normalizedName(name: string | undefined): string {
  return (name ?? '').trim().toLowerCase()
}

/**
 * Keeps only groups the API actually reported with a usable chat_id.
 * P2P chats and dissolved groups are not selectable; duplicates by chat_id are
 * collapsed. Duplicate display names are marked so the UI can show the
 * chat_id/metadata instead of guessing.
 */
export function normalizeChatDirectoryEntries(
  rawEntries: readonly RawChatListEntry[] | undefined
): ChatDirectoryEntry[] {
  const seen = new Set<string>()
  const entries: ChatDirectoryEntry[] = []

  for (const raw of rawEntries ?? []) {
    if (!raw || typeof raw !== 'object') continue
    const chatId = typeof raw.chat_id === 'string' ? raw.chat_id.trim() : ''
    if (!isVerifiableChatId(chatId) || seen.has(chatId)) continue
    if (raw.chat_mode === 'p2p') continue
    if (raw.chat_status === 'dissolved' || raw.chat_status === 'dissolved_save') continue

    seen.add(chatId)
    entries.push({
      chatId,
      name: typeof raw.name === 'string' ? raw.name.trim() : '',
      description: typeof raw.description === 'string' ? raw.description.trim() : '',
      chatMode:
        raw.chat_mode === 'topic' ? 'topic' : raw.chat_mode === 'group' ? 'group' : 'unknown',
      external: raw.external === true,
      ownerId: typeof raw.owner_id === 'string' ? raw.owner_id.trim() : '',
      duplicateName: false
    })
  }

  const nameCounts = new Map<string, number>()
  for (const entry of entries) {
    const key = normalizedName(entry.name)
    if (!key) continue
    nameCounts.set(key, (nameCounts.get(key) ?? 0) + 1)
  }
  for (const entry of entries) {
    const key = normalizedName(entry.name)
    entry.duplicateName = Boolean(key) && (nameCounts.get(key) ?? 0) > 1
  }
  return entries
}

/** Case-insensitive substring match on the group name only. */
export function filterChatDirectory(
  entries: readonly ChatDirectoryEntry[],
  query: string | undefined
): ChatDirectoryEntry[] {
  const needle = (query ?? '').trim().toLowerCase()
  if (!needle) return [...entries]
  return entries.filter((entry) => entry.name.toLowerCase().includes(needle))
}

function clampPage(page: number | undefined): number {
  if (!Number.isFinite(page)) return 1
  return Math.max(1, Math.trunc(page as number))
}

function clampPageSize(pageSize: number | undefined): number {
  if (!Number.isFinite(pageSize)) return DEFAULT_CHAT_DIRECTORY_PAGE_SIZE
  return Math.min(
    MAX_CHAT_DIRECTORY_PAGE_SIZE,
    Math.max(1, Math.trunc(pageSize as number))
  )
}

/** Paginates the already-filtered list; never mutates the input. */
export function paginateChatDirectory(
  entries: readonly ChatDirectoryEntry[],
  page: number | undefined,
  pageSize: number | undefined,
  truncated = false
): ChatDirectoryPage {
  const safePageSize = clampPageSize(pageSize)
  const total = entries.length
  const totalPages = Math.max(1, Math.ceil(total / safePageSize))
  const safePage = Math.min(clampPage(page), totalPages)
  const start = (safePage - 1) * safePageSize
  return {
    items: entries.slice(start, start + safePageSize),
    page: safePage,
    pageSize: safePageSize,
    total,
    totalPages,
    hasMore: safePage < totalPages,
    truncated
  }
}

export function buildChatDirectoryPage(
  rawEntries: readonly RawChatListEntry[] | undefined,
  options: {
    query?: string
    page?: number
    pageSize?: number
    truncated?: boolean
  } = {}
): ChatDirectoryPage {
  const entries = normalizeChatDirectoryEntries(rawEntries)
  const filtered = filterChatDirectory(entries, options.query)
  return paginateChatDirectory(filtered, options.page, options.pageSize, options.truncated === true)
}

export interface ChatListErrorInfo {
  status: Exclude<ChatDirectoryStatus, 'ok'>
  errorCode?: number
}

function readErrorCode(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined
  const candidate = (error as { code?: unknown }).code
  if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate !== 0) {
    return candidate
  }
  const response = (error as { response?: { status?: unknown } }).response
  if (response && typeof response.status === 'number') return response.status
  return undefined
}

/**
 * Maps a failed chat-list call to a UI-safe reason. It never returns the raw
 * API message, because that text is not needed to recover and may echo
 * request details; callers show localized guidance and keep manual input.
 */
export function classifyChatListError(error: unknown): ChatListErrorInfo {
  const code = readErrorCode(error)

  // Feishu: 99991672 / 99991679 = missing or denied scope.
  if (code === 99991672 || code === 99991679 || code === 403) {
    return withCode('permission_denied', code)
  }
  // Feishu: token-family failures; HTTP 401.
  if (
    code === 99991661 ||
    code === 99991663 ||
    code === 99991664 ||
    code === 99991665 ||
    code === 401
  ) {
    return withCode('identity_unavailable', code)
  }
  return code === undefined ? { status: 'error' } : { status: 'error', errorCode: code }
}

function withCode(
  status: Exclude<ChatDirectoryStatus, 'ok'>,
  code: number | undefined
): ChatListErrorInfo {
  return code === undefined ? { status } : { status, errorCode: code }
}
