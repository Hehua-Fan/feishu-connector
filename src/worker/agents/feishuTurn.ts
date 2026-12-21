/** An explicit Feishu interruption, never a timeout or service shutdown. */
export class FeishuTurnStop extends Error {
  outcome = '飞书任务已取消，未确认 Orca 执行状态。'
  constructor(private readonly recalled: boolean) { super('Feishu turn cancelled') }
  get notice(): string { return (this.recalled ? '原消息已撤回。' : '') + this.outcome }
}

export function feishuRunHeader(taskId: string): string {
  return `[FEISHU_RUN_ID:${taskId}]`
}

export function ownsFeishuPrompt(raw: string, taskId: string): boolean {
  const text = raw.replace(/\r\n/g, '\n')
  const prefix = feishuRunHeader(taskId) + '\n'
  if (text.startsWith(prefix)) return true
  const body = text.indexOf('\n\n')
  return body >= 0 && text.slice(0, body).split('\n').includes(`Subject: Feishu ${taskId}`) &&
    text.startsWith(prefix, body + 2)
}
