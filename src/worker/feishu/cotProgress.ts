import { randomUUID } from 'node:crypto'
import type { Client } from '@larksuiteoapi/node-sdk'

const endpoint = '/open-apis/im/v1/message_cot'
type Step = { stepId: string; stepName: string }
export interface CotProgressRef {
  cot_id: string
  message_id: string
  step?: Step
}

function event(event_type: string, content: Record<string, string>) {
  return { event_type, content: JSON.stringify(content), timestamp: Date.now() }
}

export class FeishuCotProgress {
  private pending = Promise.resolve()
  private lastToolLabel?: string

  constructor(
    private readonly client: Client,
    private readonly run: { runId: string; threadId: string },
    private readonly origin: { chatId: string; messageId: string },
    private readonly save: (ref: CotProgressRef) => void,
    private readonly warn: (message: string) => void,
    private ref?: CotProgressRef
  ) { this.lastToolLabel = ref?.step?.stepName }

  private async request<T>(method: 'POST' | 'PUT', path: string, data?: object, params?: object): Promise<T | undefined> {
    const res = await this.client.request<{ code: number; data?: T }>({
      method, url: endpoint + path, data, params, timeout: 4000
    })
    if (res.code !== 0) throw new Error(`API code ${res.code}`)
    return res.data
  }

  private report(action: string, err: unknown) {
    this.warn(`CoT ${action}失败：${err instanceof Error ? err.message.slice(0, 160) : '请求失败'}`)
  }

  private async sendEvents(events: ReturnType<typeof event>[]) {
    if (!this.ref) return
    const { cot_id, message_id } = this.ref
    await this.request('PUT', '', { cot_id, message_id, events })
  }

  async start(): Promise<void> {
    if (this.ref) return
    try {
      const data = await this.request<CotProgressRef>('POST', '', {
        receive_id: this.origin.chatId, origin_message_id: this.origin.messageId
      }, { receive_id_type: 'chat_id' })
      if (!data?.cot_id || !data.message_id) throw new Error('响应缺少进度消息 ID')
      this.ref = { cot_id: data.cot_id, message_id: data.message_id }
      this.save(this.ref)
      const step = { stepId: randomUUID(), stepName: '开始处理' }
      await this.sendEvents([event('RUN_STARTED', this.run), event('STEP_STARTED', step)])
      this.ref = { ...this.ref, step }
      this.save(this.ref)
    } catch (err) {
      this.report('启动', err)
    }
  }

  showTool(name: string): void {
    if (!this.ref || !name.trim()) return
    const label = `调用工具：${name}`
    // Polls repeat the same tool on start, completion and subsequent text updates.
    if (label === this.lastToolLabel) return
    this.lastToolLabel = label
    this.pending = this.pending.then(async () => {
      if (!this.ref) return
      const previous = this.ref.step
      const next = { stepId: randomUUID(), stepName: label }
      const events = previous ? [event('STEP_FINISHED', previous)] : []
      events.push(event('STEP_STARTED', next))
      await this.sendEvents(events)
      this.ref = { ...this.ref, step: next }
      this.save(this.ref)
    }).catch(err => this.report('工具进度', err))
  }

  async finish(status: 'done' | 'error'): Promise<void> {
    await this.pending
    if (!this.ref) return
    const { step, cot_id, message_id } = this.ref
    const events = step ? [event('STEP_FINISHED', step)] : []
    if (status === 'done') {
      const completed = { stepId: randomUUID(), stepName: '完成处理' }
      events.push(event('STEP_STARTED', completed), event('STEP_FINISHED', completed))
    }
    events.push(event('RUN_FINISHED', { ...this.run, status }))
    await this.sendEvents(events).catch(err => this.report('结束事件', err))
    // Closing the native component is a separate request, even if a step update failed.
    const close = () => this.request('POST', `/complete/${encodeURIComponent(cot_id)}`, undefined, {
      message_id, reason: status
    })
    await close().catch(close).catch(err => this.report('关闭', err))
  }
}
