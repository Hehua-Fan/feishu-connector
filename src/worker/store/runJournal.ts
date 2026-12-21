import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { FeishuChatType, ReplyFormat } from '../../shared/types'
import type { CotProgressRef } from '../feishu/cotProgress'
import type { OrcaSessionBinding } from '../agents/orcaSessionRunner'

/**
 * A Feishu run that has started but not yet been answered. The row exists only
 * while the run is open: it is written when the run starts, updated as the run
 * gains an Orca binding, a reply card, progress and a working reaction, and
 * deleted once the run is answered or cancelled. Rows left behind by a restart
 * or crash are what the service resumes on startup.
 */
export interface FeishuRunRecord {
  id: string
  botId: string
  sessionKey: string
  chatId: string
  chatType: FeishuChatType
  threadId?: string
  replyToMessageId?: string
  senderOpenId: string
  /** The user's turn as saved to session history. */
  prompt: string
  agentId: string
  agentDisplayName: string
  model?: string
  timeoutSec: number
  cwd: string
  environment: string
  startedAt: number
  voiceTranscript?: string
  mergedCount?: number
  /** Set once the run is attached to an Orca session. */
  binding?: OrcaSessionBinding
  /** Streaming reply card already sent for this run, if any. */
  card?: { cardId?: string; messageId?: string }
  cot?: CotProgressRef
  replyFormat?: ReplyFormat
  reaction?: { messageId: string; reactionId: string; emojiType: string }
}

/**
 * Small JSON-file journal for open Feishu runs. Synchronous writes keep the
 * record durable before the next await, so a worker restart or crash can still
 * pick up a turn that already reached Orca.
 */
export class FeishuRunJournal {
  private readonly filePath: string
  private records = new Map<string, FeishuRunRecord>()

  constructor(filePath: string) {
    this.filePath = filePath
    this.load()
  }

  private load(): void {
    try {
      const raw = JSON.parse(readFileSync(this.filePath, 'utf8')) as unknown
      if (Array.isArray(raw)) {
        for (const item of raw) {
          const rec = parseRecord(item)
          if (rec) this.records.set(rec.id, rec)
        }
      }
    } catch {
      // Missing or corrupt journal: start empty.
    }
  }

  private persist(): void {
    mkdirSync(dirname(this.filePath), { recursive: true, mode: 0o700 })
    const tmp = `${this.filePath}.tmp`
    const list = Array.from(this.records.values()).sort((a, b) => a.startedAt - b.startedAt)
    writeFileSync(tmp, JSON.stringify(list), { encoding: 'utf8', mode: 0o600 })
    renameSync(tmp, this.filePath)
  }

  open(record: FeishuRunRecord): void {
    this.records.set(record.id, record)
    this.persist()
  }

  update(id: string, patch: Partial<Omit<FeishuRunRecord, 'id'>>): void {
    const current = this.records.get(id)
    if (!current) return
    this.records.set(id, { ...current, ...patch, id })
    this.persist()
  }

  close(id: string): void {
    if (!this.records.delete(id)) return
    this.persist()
  }

  get(id: string): FeishuRunRecord | undefined {
    return this.records.get(id)
  }

  /** Open runs, oldest first. Corrupt rows are dropped. */
  list(): FeishuRunRecord[] {
    return Array.from(this.records.values()).sort((a, b) => a.startedAt - b.startedAt)
  }
}

function parseRecord(raw: unknown): FeishuRunRecord | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const rec = raw as FeishuRunRecord
  if (typeof rec.id !== 'string' || typeof rec.botId !== 'string' || typeof rec.sessionKey !== 'string') {
    return undefined
  }
  return rec
}
