import type { Client } from '@larksuiteoapi/node-sdk'
import {
  buildChatDirectoryPage,
  CHAT_DIRECTORY_FETCH_PAGE_SIZE,
  classifyChatListError,
  MAX_CHAT_DIRECTORY_PAGES,
  type RawChatListEntry
} from '../../shared/chatDirectory'
import type { ChatDirectoryPage, ChatDirectoryStatus, FeishuChatType, ListBotChatsResult } from '../../shared/types'
import { fetchImageAsDataUri } from './testConnection'

const CHAT_AVATAR_TTL_MS = 30 * 60 * 1000
const chatAvatarCache = new Map<string, { dataUri?: string; cachedAt: number }>()

async function resolveChatAvatarDataUri(url: string): Promise<string | undefined> {
  const now = Date.now()
  const cached = chatAvatarCache.get(url)
  if (cached && now - cached.cachedAt < CHAT_AVATAR_TTL_MS) {
    return cached.dataUri
  }
  const dataUri = await fetchImageAsDataUri(url)
  chatAvatarCache.set(url, { dataUri, cachedAt: now })
  return dataUri
}

export interface ChatListReply {
  code?: number
  msg?: string
  data?: {
    items?: RawChatListEntry[]
    page_token?: string
    has_more?: boolean
  }
}

/**
 * Minimal structural shape of `client.im.v1.chat.list`. Tests supply a fake
 * with only this method, which also proves the feature never reaches message
 * APIs or any other Feishu surface.
 */
export interface ChatListClient {
  im: {
    v1: {
      chat: {
        list: (payload?: {
          params?: {
            page_size?: number
            page_token?: string
            sort_type?: 'ByCreateTimeAsc' | 'ByActiveTimeDesc'
          }
        }) => Promise<ChatListReply>
      }
    }
  }
}

export interface ListBotChatsOptions {
  query?: string
  page?: number
  pageSize?: number
  /** Test seam; production uses the bounded default. */
  maxPages?: number
  fetchPageSize?: number
}

function failed(status: ChatDirectoryStatus, errorCode?: number): ListBotChatsResult {
  return errorCode === undefined
    ? { status, verifiedSenders: [] }
    : { status, errorCode, verifiedSenders: [] }
}

/**
 * Reads only `GET /open-apis/im/v1/chats` with the selected bot's own tenant
 * token. It never requests a scope, never lists messages, and never falls back
 * to another bot. The whole (bounded) result set is scanned so a name search
 * and duplicate-name marking are not limited to the first server page; local
 * pagination is applied afterwards.
 */
export async function listBotChats(
  client: ChatListClient,
  options: ListBotChatsOptions = {}
): Promise<ListBotChatsResult> {
  const maxPages = Math.max(1, Math.min(options.maxPages ?? MAX_CHAT_DIRECTORY_PAGES, MAX_CHAT_DIRECTORY_PAGES))
  const fetchPageSize = Math.max(1, Math.min(options.fetchPageSize ?? CHAT_DIRECTORY_FETCH_PAGE_SIZE, 100))

  const rawEntries: RawChatListEntry[] = []
  let pageToken: string | undefined
  let fetchedPages = 0
  let truncated = false
  let reachedEnd = false

  try {
    while (fetchedPages < maxPages) {
      const reply = await client.im.v1.chat.list({
        params: {
          page_size: fetchPageSize,
          ...(pageToken ? { page_token: pageToken } : {})
        }
      })
      fetchedPages += 1

      if (!reply) return failed('error')
      if (typeof reply.code === 'number' && reply.code !== 0) {
        const classified = classifyChatListError(reply)
        return failed(classified.status, classified.errorCode)
      }

      const items = reply.data?.items
      if (Array.isArray(items)) {
        for (const item of items) rawEntries.push(item)
      }

      if (!reply.data?.has_more) {
        reachedEnd = true
        break
      }
      const nextToken =
        typeof reply.data.page_token === 'string' ? reply.data.page_token.trim() : ''
      // A repeated/absent token cannot make progress; stop rather than loop.
      if (!nextToken || nextToken === pageToken) {
        truncated = true
        break
      }
      pageToken = nextToken
    }

    // We stopped because of the page cap, not because Feishu said "no more".
    if (!reachedEnd) truncated = true

    const page: ChatDirectoryPage = buildChatDirectoryPage(rawEntries, {
      query: options.query,
      page: options.page,
      pageSize: options.pageSize,
      truncated
    })

    const avatarUrls = new Map<string, string>()
    for (const raw of rawEntries) {
      const id = typeof raw?.chat_id === 'string' ? raw.chat_id.trim() : ''
      const avatar = typeof raw?.avatar === 'string' ? raw.avatar.trim() : ''
      if (id && avatar && !avatarUrls.has(id)) avatarUrls.set(id, avatar)
    }
    await Promise.all(
      page.items.map(async (item) => {
        const url = avatarUrls.get(item.chatId)
        if (!url) return
        const dataUri = await resolveChatAvatarDataUri(url)
        if (dataUri) item.avatarDataUri = dataUri
      })
    )
    return { status: 'ok', page, verifiedSenders: [] }
  } catch (error) {
    const classified = classifyChatListError(error)
    return failed(classified.status, classified.errorCode)
  }
}

export async function getGroupName(client: Client, chatId: string): Promise<string | null> {
  try {
    const chat = await client.im.v1.chat.get({ path: { chat_id: chatId } })
    return chat.code ? null : chat.data?.name?.trim() || null
  } catch {
    // Older bot installations may lack permission to read chat information.
    return null
  }
}

export async function newSessionTitle(
  client: Client,
  chatId: string,
  chatType: FeishuChatType,
  botName: string,
  threadId?: string
): Promise<string> {
  if (chatType === 'p2p') return `飞书 · ${botName} · 私聊`
  const title = `${await getGroupName(client, chatId) || chatId} · 飞书 · ${botName}`
  return threadId ? `${title} · 话题#${threadId.slice(-6)}` : title
}
