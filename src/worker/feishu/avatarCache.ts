interface CachedBotIdentity {
  avatarDataUri?: string
  botOpenId?: string
  botName?: string
  cachedAt: number
}

const TTL_MS = 30 * 60 * 1000
const cache = new Map<string, CachedBotIdentity>()

export function cacheBotIdentity(appId: string, data: Omit<CachedBotIdentity, 'cachedAt'>): void {
  if (!appId) return
  const existing = cache.get(appId)
  cache.set(appId, {
    avatarDataUri: data.avatarDataUri ?? existing?.avatarDataUri,
    botOpenId: data.botOpenId ?? existing?.botOpenId,
    botName: data.botName ?? existing?.botName,
    cachedAt: Date.now()
  })
}

export function getCachedBotIdentity(appId: string): CachedBotIdentity | undefined {
  const item = cache.get(appId)
  if (!item) return undefined
  if (Date.now() - item.cachedAt > TTL_MS) {
    cache.delete(appId)
    return undefined
  }
  return item
}
