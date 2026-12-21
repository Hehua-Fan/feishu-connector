import type { BridgePlugin } from '../types'

const DOC = `### 群聊回复位置

控制普通群聊里 **顶层 @ 机器人** 时，审批卡和最终结果发到哪里。

- **在话题中回复（默认）**：审批卡和结果卡进入原消息的话题，适合集中讨论。
- **直接在群里回复**：审批卡和结果卡作为普通群消息发送，并引用原提问，群成员不用点开话题就能看到和审批。
- **已有话题内发起的请求**：始终留在该话题，不受这个开关影响。
- **私聊**：不适用，保持原样。

这个插件只改变发送位置，不改变会话 key、权限校验或任务执行。`

const DOC_EN = `### Group Reply Position

Controls where the approval card and final result go for a **top-level group @mention**.

- **Reply in thread (default)**: the approval card and result stay in the thread under the original message.
- **Reply in the group**: they appear as normal group messages, quoting the original question, so members can see and approve without opening the thread.
- **Requests started inside an existing thread**: always stay in that thread.
- **Direct messages**: not affected.

The plugin changes delivery placement only; session keys, permissions and task execution are unchanged.`

export const groupReplyPositionPlugin: BridgePlugin = {
  meta: {
    id: 'group-reply-position',
    name: '群聊回复位置',
    nameEn: 'Group Reply Position',
    version: '1.0.0',
    author: 'Feishu Connector',
    description: '选择普通群聊顶层 @ 机器人时，审批卡和结果卡进入话题还是直接发在群里。',
    descriptionEn:
      'Choose whether approval and result cards go into a thread or directly into the group for top-level group mentions.',
    category: 'presentation',
    builtin: true,
    defaultEnabled: false,
    hooks: ['resolveReplyTarget'],
    docs: DOC,
    docsEn: DOC_EN,
    configSchema: [
      {
        key: 'position',
        label: '群聊回复位置',
        labelEn: 'Group reply position',
        type: 'radio',
        defaultValue: 'thread',
        options: [
          {
            value: 'thread',
            label: '在话题中回复（默认）',
            labelEn: 'Reply in thread (default)'
          },
          {
            value: 'group',
            label: '直接在群里回复',
            labelEn: 'Reply directly in the group'
          }
        ],
        description: '仅影响普通群聊顶层的 @ 消息；已有话题内发起的请求始终留在话题。',
        descriptionEn:
          'Only affects top-level group mentions; requests started inside a thread stay in that thread.'
      }
    ]
  },

  resolveReplyTarget(ctx) {
    if (!ctx.isTopLevelGroupMention) return undefined
    return { replyInThread: ctx.config.position !== 'group' }
  }
}
