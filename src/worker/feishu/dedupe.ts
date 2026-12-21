export class MessageDeduper {
  private readonly seen = new Map<string, number>()
  private readonly ttlMs: number
  private readonly maxEntries: number

  constructor(ttlMs = 10 * 60 * 1000, maxEntries = 2000) {
    this.ttlMs = ttlMs
    this.maxEntries = maxEntries
  }

  /**
   * Returns true if this messageId was NOT seen recently (and records it).
   * Returns false if it is a duplicate.
   */
  markIfNew(messageId: string, now = Date.now()): boolean {
    this.prune(now)
    const existing = this.seen.get(messageId)
    if (existing !== undefined && now - existing < this.ttlMs) {
      return false
    }
    this.seen.set(messageId, now)
    if (this.seen.size > this.maxEntries) {
      const oldestKey = this.seen.keys().next().value
      if (oldestKey !== undefined) {
        this.seen.delete(oldestKey)
      }
    }
    return true
  }

  private prune(now: number): void {
    for (const [id, ts] of this.seen.entries()) {
      if (now - ts >= this.ttlMs) {
        this.seen.delete(id)
      } else {
        // Insertion order means once we hit a fresh entry we can stop
        break
      }
    }
  }

  get size(): number {
    return this.seen.size
  }

  clear(): void {
    this.seen.clear()
  }
}
