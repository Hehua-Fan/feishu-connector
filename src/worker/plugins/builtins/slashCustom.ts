import type { BridgePlugin } from '../types'

interface ParsedCustomRule {
  command: string
  mode: 'intercept' | 'passthrough'
  template: string
}

function parseRules(raw: string): ParsedCustomRule[] {
  const rules: ParsedCustomRule[] = []
  for (const line of raw.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue

    const interceptIdx = trimmed.indexOf('=>')
    const passIdx = trimmed.indexOf('->')

    let mode: 'intercept' | 'passthrough'
    let sepIdx: number
    if (interceptIdx > 0 && (passIdx < 0 || interceptIdx < passIdx)) {
      mode = 'intercept'
      sepIdx = interceptIdx
    } else if (passIdx > 0) {
      mode = 'passthrough'
      sepIdx = passIdx
    } else {
      continue
    }

    const cmd = trimmed.slice(0, sepIdx).trim().replace(/^\//, '').toLowerCase()
    const template = trimmed.slice(sepIdx + 2).trim()
    if (cmd && template) {
      rules.push({ command: cmd, mode, template })
    }
  }
  return rules
}

export const slashCustomPlugin: BridgePlugin = {
  meta: {
    id: 'slash-custom',
    name: '自定义斜杠命令',
    nameEn: 'Custom Slash Commands',
    version: '1.0.0',
    author: 'Feishu Connector',
    description:
      '按行配置自定义 /命令：使用 => 直接回复并拦截；使用 -> 展开为提示词模板（支持 {{args}}）并继续交给 Agent 执行。',
    descriptionEn:
      'Define custom /commands line-by-line: use "=>" to reply and intercept, or "->" to expand a prompt template (with {{args}}) and continue to the Agent.',
    category: 'command',
    builtin: true,
    defaultEnabled: false,
    commands: ['ping', 'review'],
    hooks: ['onCommand'],
    configSchema: [
      {
        key: 'rules',
        label: '命令规则（每行一条）',
        labelEn: 'Command rules (one per line)',
        description:
          '格式：/命令 => 直接回复内容（拦截） 或 /命令 -> 展开后的提示词 {{args}}（不拦截，交给 Agent）',
        descriptionEn:
          'Format: /cmd => direct reply (intercept) OR /cmd -> expanded prompt {{args}} (pass through to Agent)',
        placeholder: '/ping => pong!\n/review -> 请帮我做代码审查，重点关注边界条件与性能：{{args}}',
        type: 'textarea',
        defaultValue:
          '/ping => 🏓 pong!\n/review -> 请帮我做一次简洁的代码审查，重点关注边界条件与潜在 Bug：{{args}}'
      },
      {
        key: 'notifyOnPassthrough',
        label: '放行给 Agent 时先发一条提示消息',
        labelEn: 'Send ack message when passing through to Agent',
        type: 'boolean',
        defaultValue: false
      }
    ]
  },

  onCommand(ctx) {
    const rawRules = typeof ctx.config.rules === 'string' ? ctx.config.rules : ''
    const rules = parseRules(rawRules)
    const matched = rules.find((r) => r.command === ctx.command)
    if (!matched) return { action: 'pass' }

    const expanded = matched.template.replace(/\{\{args\}\}/g, ctx.args).trim()

    if (matched.mode === 'intercept') {
      return {
        action: 'handled',
        reply: expanded
      }
    }

    return {
      action: 'continue',
      modifiedText: expanded,
      ...(ctx.config.notifyOnPassthrough ? { reply: `⚡ 已触发自定义命令 /${matched.command}，正在交给 Agent 处理…` } : {})
    }
  }
}
