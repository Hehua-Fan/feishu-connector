import { useEffect, useState } from 'preact/hooks'
import type {
  BotPluginSetting,
  BridgePluginCategory,
  BridgePluginConfigField,
  BridgePluginMeta
} from '../../shared/types'
import type { Dictionary, Locale } from '../i18n'
import {
  PLUGIN_API_DOC_MD,
  PLUGIN_API_DOC_MD_EN,
  PLUGIN_STARTER_TEMPLATE,
  PLUGIN_STARTER_TEMPLATE_EN
} from '../pluginDocs'
import { requestWorker } from '../rpc'
import { CheckboxRow } from './CheckboxRow'
import { ChatPicker } from './ChatPicker'
import { Modal } from './Modal'

interface PluginsTabProps {
  plugins: BridgePluginMeta[]
  botId: string
  botName: string
  settings: Record<string, BotPluginSetting>
  onChange: (next: Record<string, BotPluginSetting>) => void
  onPluginsChanged: (plugins: BridgePluginMeta[]) => void
  onOpenDocs: () => void
  onOpenImport: () => void
  notify: (msg: string) => void
  locale: Locale
  t: Dictionary
}

function categoryLabel(cat: BridgePluginCategory, t: Dictionary): string {
  switch (cat) {
    case 'command':
      return t.pluginCatCommand
    case 'context':
      return t.pluginCatContext
    case 'postprocess':
      return t.pluginCatPostprocess
    case 'presentation':
      return t.pluginCatPresentation
    default:
      return t.pluginCatEvent
  }
}

function PluginDocs({ label, text }: { label: string; text: string }) {
  return (
    <details class="fab-plugin-docs">
      <summary class="fab-plugin-docs-summary">
        <span class="fab-details-chevron" aria-hidden="true" />
        <span>{label}</span>
      </summary>
      <div class="fab-plugin-docs-body">
        {text.split('\n').map((line, index) => {
          const trimmed = line.trim()
          if (!trimmed) return <div key={index} class="fab-plugin-docs-space" />
          if (trimmed.startsWith('### ')) {
            return <strong key={index}>{renderInlineMarkdown(trimmed.slice(4))}</strong>
          }
          if (trimmed.startsWith('## ')) {
            return <strong key={index}>{renderInlineMarkdown(trimmed.slice(3))}</strong>
          }
          if (trimmed.startsWith('# ')) {
            return <strong key={index}>{renderInlineMarkdown(trimmed.slice(2))}</strong>
          }
          return <div key={index}>{renderInlineMarkdown(line)}</div>
        })}
      </div>
    </details>
  )
}

export function PluginsTab({
  plugins,
  botId,
  botName,
  settings,
  onChange,
  onPluginsChanged,
  onOpenDocs,
  onOpenImport,
  notify,
  locale,
  t
}: PluginsTabProps) {
  const isEn = locale === 'en'
  const [busy, setBusy] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<BridgePluginMeta | null>(null)
  const [chatPickerField, setChatPickerField] = useState<{
    pluginId: string
    fieldKey: string
  } | null>(null)

  useEffect(() => setChatPickerField(null), [botId])

  const getEnabled = (p: BridgePluginMeta): boolean => {
    const s = settings[p.id]
    return s !== undefined ? Boolean(s.enabled) : p.defaultEnabled
  }

  const getFieldValue = (
    p: BridgePluginMeta,
    field: BridgePluginConfigField
  ): boolean | string | number | string[] | Record<string, string> => {
    const raw = settings[p.id]?.config?.[field.key]
    if (raw !== undefined) return raw as boolean | string | number | string[] | Record<string, string>
    return field.defaultValue ?? ''
  }

  const togglePlugin = (p: BridgePluginMeta) => {
    const current = settings[p.id]
    onChange({
      ...settings,
      [p.id]: {
        enabled: !getEnabled(p),
        ...(current?.config ? { config: current.config } : {})
      }
    })
  }

  const updateField = (p: BridgePluginMeta, key: string, value: unknown) => {
    const current = settings[p.id]
    onChange({
      ...settings,
      [p.id]: {
        enabled: getEnabled(p),
        config: {
          ...(current?.config ?? {}),
          [key]: value
        }
      }
    })
  }

  const appendChatId = (p: BridgePluginMeta, field: BridgePluginConfigField, chatId: string) => {
    const current = getFieldValue(p, field)
    const values = Array.isArray(current)
      ? current.map(String)
      : String(current).split(/[\n,]+/)
    const normalized = values.map((value) => value.trim()).filter(Boolean)
    if (!normalized.includes(chatId)) normalized.push(chatId)
    updateField(p, field.key, normalized)
    setChatPickerField(null)
  }

  const handleReload = async () => {
    setBusy(true)
    try {
      const res = await requestWorker('plugins.reload', undefined)
      onPluginsChanged(res.plugins)
      if (res.errors.length > 0) {
        notify(`${isEn ? 'Reloaded with errors' : '刷新完成，部分插件加载失败'}: ${res.errors[0]}`)
      } else {
        notify(isEn ? 'External plugins reloaded' : '已刷新外部插件')
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  const handleRemove = async (p: BridgePluginMeta) => {
    setBusy(true)
    try {
      const res = await requestWorker('plugins.remove', { id: p.id })
      onPluginsChanged(res.plugins)
      const next = { ...settings }
      delete next[p.id]
      onChange(next)
      notify(`${isEn ? 'Removed plugin' : '已卸载插件'}: ${p.name}`)
    } catch (err) {
      notify(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  const builtins = plugins.filter((p) => p.builtin)
  const external = plugins.filter((p) => !p.builtin)
  const enabledBuiltins = builtins.filter((p) => getEnabled(p)).length

  const renderPluginCard = (p: BridgePluginMeta) => {
    const enabled = getEnabled(p)
    const pack = p.i18n?.[locale]
    const title = pack?.name || (isEn && p.nameEn) || p.name
    const desc = pack?.description || (isEn && p.descriptionEn) || p.description

    return (
            <div key={p.id} class="fab-card">
              <div class="fab-card-header">
                <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0;">
                  <h3 class="fab-card-title">{title}</h3>
                  <span class="fab-badge">v{p.version}</span>
                  <span class="fab-badge fab-badge-primary">{categoryLabel(p.category, t)}</span>
                  <span class="fab-badge">{p.builtin ? t.pluginBuiltin : t.pluginCommunity}</span>
                </div>
                <div style="display: flex; align-items: center; gap: 10px; flex-shrink: 0;">
                  {!p.builtin && (
                    <button
                      type="button"
                      class="fab-btn fab-btn-danger fab-btn-sm"
                      disabled={busy}
                      onClick={() => setRemoveTarget(p)}
                    >
                      {isEn ? 'Remove' : '卸载'}
                    </button>
                  )}
                  <button
                    type="button"
                    class="fab-switch"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={title}
                    onClick={() => togglePlugin(p)}
                  >
                    <span class="fab-switch-thumb" />
                  </button>
                </div>
              </div>

              <div class="fab-hint">{desc}</div>

              {(p.commands?.length || p.hooks.length > 0 || p.sourcePath) && (
                <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                  {p.commands?.map((cmd) => (
                    <code key={cmd}>/{cmd}</code>
                  ))}
                  {p.hooks.map((hk) => (
                    <span key={hk} class="fab-badge">
                      {hk}
                    </span>
                  ))}
                  {p.sourcePath && (
                    <span class="fab-hint" style="margin-left: auto;" title={p.sourcePath}>
                      {p.sourcePath.split(/[/\\]/).pop()}
                    </span>
                  )}
                </div>
              )}

              {enabled && p.configSchema.length > 0 && (
                <div
                  class="fab-stack"
                  style="padding-top: 10px; border-top: 1px solid var(--fab-line);"
                >
                  {p.configSchema.map((field) => {
                    const fieldPack = pack?.fields?.[field.key]
                    const label = fieldPack?.label || (isEn && field.labelEn) || field.label
                    const hint =
                      fieldPack?.description || (isEn && field.descriptionEn) || field.description
                    const placeholder = fieldPack?.placeholder || field.placeholder
                    const val = getFieldValue(p, field)
                    if (field.visibleWhen) {
                      const dependency = p.configSchema.find(
                        (candidate) => candidate.key === field.visibleWhen?.key
                      )
                      const dependencyValue = dependency
                        ? getFieldValue(p, dependency)
                        : settings[p.id]?.config?.[field.visibleWhen.key]
                      if (dependencyValue !== field.visibleWhen.equals) return null
                    }

                    if (field.type === 'divider') {
                      return (
                        <div
                          key={field.key}
                          style="padding-top: 6px; border-top: 1px dashed var(--fab-line); font-size: 11.5px; font-weight: 600; color: var(--orca-muted-foreground);"
                        >
                          {label}
                        </div>
                      )
                    }

                    if (field.type === 'notice') {
                      return (
                        <div key={field.key} class="fab-alert">
                          <div>{label}</div>
                          {hint && (
                            <div class="fab-hint" style="margin-top: 2px;">
                              {hint}
                            </div>
                          )}
                        </div>
                      )
                    }

                    if (field.type === 'boolean') {
                      return (
                        <div key={field.key} class="fab-setting-list">
                          <CheckboxRow
                            checked={Boolean(val)}
                            onChange={(checked) => updateField(p, field.key, checked)}
                            label={label}
                            hint={hint}
                          />
                        </div>
                      )
                    }

                    if (field.type === 'select' && field.options) {
                      return (
                        <div key={field.key} class="fab-field">
                          <label class="fab-label">{label}</label>
                          <select
                            class="fab-select"
                            value={String(val)}
                            onChange={(e) => updateField(p, field.key, e.currentTarget.value)}
                          >
                            {field.options.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {(isEn && opt.labelEn) || opt.label}
                              </option>
                            ))}
                          </select>
                          {hint && <span class="fab-hint">{hint}</span>}
                        </div>
                      )
                    }


                    if (field.type === 'radio' && field.options) {
                      return (
                        <div key={field.key} class="fab-field">
                          <label class="fab-label">{label}</label>
                          <div class="fab-scope-choice" role="radiogroup" aria-label={label}>
                            {field.options.map((opt) => (
                              <label
                                key={opt.value}
                                class={`fab-scope-option ${String(val) === opt.value ? 'is-active' : ''}`}
                              >
                                <input
                                  type="radio"
                                  name={`plugin-${p.id}-${field.key}`}
                                  checked={String(val) === opt.value}
                                  onChange={() => updateField(p, field.key, opt.value)}
                                />
                                <span>
                                  <strong>{(isEn && opt.labelEn) || opt.label}</strong>
                                </span>
                              </label>
                            ))}
                          </div>
                          {hint && <span class="fab-hint">{hint}</span>}
                        </div>
                      )
                    }

                    if (field.type === 'textarea') {
                      return (
                        <div key={field.key} class="fab-field">
                          <label class="fab-label">{label}</label>
                          <textarea
                            class="fab-textarea"
                            style="min-height: 92px;"
                            value={String(val)}
                            placeholder={placeholder}
                            onInput={(e) => updateField(p, field.key, e.currentTarget.value)}
                          />
                          {hint && <span class="fab-hint">{hint}</span>}
                        </div>
                      )
                    }

                    if (field.type === 'tags') {
                      const tagsText = Array.isArray(val) ? val.join(', ') : String(val)
                      return (
                        <div key={field.key} class="fab-field">
                          <label class="fab-label">{label}</label>
                          <input
                            class="fab-input"
                            value={tagsText}
                            placeholder={field.placeholder || 'tag1, tag2'}
                            onInput={(e) => {
                              const arr = e.currentTarget.value
                                .split(/[\n,]+/)
                                .map((s) => s.trim())
                                .filter(Boolean)
                              updateField(p, field.key, arr)
                            }}
                          />
                          {hint && <span class="fab-hint">{hint}</span>}
                        </div>
                      )
                    }

                    if (field.type === 'chat-picker') {
                      const ids = Array.isArray(val)
                        ? val.map(String)
                        : String(val).split(/[\n,]+/)
                      return (
                        <div key={field.key} class="fab-field">
                          <label class="fab-label">{label}</label>
                          <textarea
                            class="fab-textarea"
                            style="min-height: 72px;"
                            value={ids.join('\n')}
                            placeholder={placeholder || 'oc_xxx'}
                            onInput={(e) => {
                              const next = e.currentTarget.value
                                .split(/[\n,]+/)
                                .map((value) => value.trim())
                                .filter(Boolean)
                              updateField(p, field.key, next)
                            }}
                          />
                          <div>
                            <button
                              type="button"
                              class="fab-btn fab-btn-sm"
                              onClick={() =>
                                setChatPickerField({ pluginId: p.id, fieldKey: field.key })
                              }
                            >
                              {isEn ? 'Choose joined group' : '选择已加入的群'}
                            </button>
                          </div>
                          {hint && <span class="fab-hint">{hint}</span>}
                        </div>
                      )
                    }

                    if (field.type === 'kv') {
                      const kvObj =
                        val && typeof val === 'object' && !Array.isArray(val)
                          ? (val as Record<string, string>)
                          : {}
                      const kvText = Object.entries(kvObj)
                        .map(([k, v]) => `${k}=${v}`)
                        .join('\n')
                      return (
                        <div key={field.key} class="fab-field">
                          <label class="fab-label">{label}</label>
                          <textarea
                            class="fab-textarea"
                            style="min-height: 76px;"
                            value={kvText}
                            placeholder={field.placeholder || 'key1=value1\nkey2=value2'}
                            onInput={(e) => {
                              const nextObj: Record<string, string> = {}
                              for (const line of e.currentTarget.value.split('\n')) {
                                const idx = line.indexOf('=')
                                if (idx <= 0) continue
                                const k = line.slice(0, idx).trim()
                                const v = line.slice(idx + 1).trim()
                                if (k) nextObj[k] = v
                              }
                              updateField(p, field.key, nextObj)
                            }}
                          />
                          {hint && <span class="fab-hint">{hint}</span>}
                        </div>
                      )
                    }

                    if (field.type === 'number') {
                      return (
                        <div key={field.key} class="fab-field">
                          <label class="fab-label">{label}</label>
                          <input
                            class="fab-input"
                            type="number"
                            min={field.min}
                            max={field.max}
                            value={Number(val)}
                            onInput={(e) => updateField(p, field.key, Number(e.currentTarget.value))}
                          />
                          {hint && <span class="fab-hint">{hint}</span>}
                        </div>
                      )
                    }

                    return (
                      <div key={field.key} class="fab-field">
                        <label class="fab-label">{label}</label>
                        <input
                          class="fab-input"
                          type={field.type === 'password' ? 'password' : 'text'}
                          value={String(val)}
                          placeholder={field.placeholder}
                          onInput={(e) => updateField(p, field.key, e.currentTarget.value)}
                        />
                        {hint && <span class="fab-hint">{hint}</span>}
                      </div>
                    )
                  })}
                </div>
              )}

              {((isEn && p.docsEn) || p.docs) && (
                <PluginDocs
                  label={isEn ? 'Plugin docs' : '插件文档'}
                  text={((isEn && p.docsEn) || p.docs) as string}
                />
              )}
            </div>
    )
  }

  return (
    <>
      <div class="fab-card" style="gap: 8px;">
        <div class="fab-card-header" style="flex-wrap: wrap; gap: 8px;">
          <h3 class="fab-card-title">{t.pluginsSectionTitle}</h3>
          <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
            <button
              type="button"
              class="fab-btn fab-btn-sm"
              onClick={onOpenDocs}
            >
              {isEn ? 'API Docs' : '接口文档'}
            </button>
            <button
              type="button"
              class="fab-btn fab-btn-sm"
              disabled={busy}
              onClick={() => void handleReload()}
            >
              {isEn ? 'Reload' : '刷新'}
            </button>
            <button
              type="button"
              class="fab-btn fab-btn-primary fab-btn-sm"
              onClick={onOpenImport}
            >
              + {isEn ? 'Import' : '导入插件'}
            </button>
          </div>
        </div>
        <div class="fab-hint">{t.pluginsSectionHint}</div>
      </div>

      {plugins.length === 0 ? (
        <div class="fab-empty-inline">{t.pluginsEmpty}</div>
      ) : (
        <>
          <details class="fab-plugin-builtins" data-testid="builtin-plugins">
            <summary class="fab-plugin-builtins-summary">
              <span class="fab-details-chevron" aria-hidden="true" />
              <span class="fab-card-title">
                {isEn ? 'Built-in plugins' : '官方内置插件'}
              </span>
              <span class="fab-badge">{builtins.length}</span>
              <span class="fab-hint">
                {isEn
                  ? `${enabledBuiltins}/${builtins.length} on`
                  : `已启用 ${enabledBuiltins}/${builtins.length}`}
              </span>
              <span class="fab-hint fab-plugin-section-hint">
                {isEn ? 'Off by default · cannot be removed' : '默认关闭 · 不可卸载'}
              </span>
            </summary>
            <div class="fab-plugin-builtins-body fab-stack">
              {builtins.map(renderPluginCard)}
            </div>
          </details>

          <section class="fab-plugin-section">
            <div class="fab-plugin-section-header">
              <span class="fab-card-title">
                {isEn ? 'External plugins' : '外部插件'}
              </span>
              <span class="fab-badge">{external.length}</span>
              <span class="fab-hint fab-plugin-section-hint">
                {isEn ? 'Installed from .mjs files' : '从 .mjs 文件安装'}
              </span>
            </div>
            {external.length === 0 ? (
              <div class="fab-empty-inline fab-plugin-empty">
                <div>
                  <strong>{isEn ? 'No external plugins yet' : '还没有安装外部插件'}</strong>
                  <span class="fab-hint">
                    {isEn
                      ? 'Install a .mjs plugin to add custom hooks or commands.'
                      : '安装一个 .mjs 插件，添加自定义 hook 或命令。'}
                  </span>
                </div>
                <button type="button" class="fab-btn fab-btn-sm" onClick={onOpenImport}>
                  + {isEn ? 'Import' : '导入插件'}
                </button>
              </div>
            ) : (
              <div class="fab-stack">
                {external.map(renderPluginCard)}
              </div>
            )}
          </section>
        </>
      )}

      {removeTarget && (
        <Modal
          title={isEn ? 'Remove external plugin?' : '卸载外部插件？'}
          onClose={() => setRemoveTarget(null)}
          dismissOnBackdrop
          style={{ maxWidth: 420 }}
        >
          <strong style="font-size: 14.5px;">
            {isEn ? 'Remove external plugin?' : '卸载外部插件？'}
          </strong>
          <div class="fab-hint" style="margin-top: 8px;">
            {isEn
              ? `This deletes the installed file for "${removeTarget.name}". Plugin data is kept.`
              : `将删除已安装的「${removeTarget.name}」插件文件，插件数据保留。`}
          </div>
          <div class="fab-row-end" style="margin-top: 16px;">
            <button type="button" class="fab-btn" onClick={() => setRemoveTarget(null)}>
              {t.cancel}
            </button>
            <button
              type="button"
              class="fab-btn fab-btn-danger"
              disabled={busy}
              onClick={() => {
                const target = removeTarget
                setRemoveTarget(null)
                void handleRemove(target)
              }}
            >
              {isEn ? 'Remove' : '卸载'}
            </button>
          </div>
        </Modal>
      )}

      {chatPickerField && (() => {
        const plugin = plugins.find((item) => item.id === chatPickerField.pluginId)
        const field = plugin?.configSchema.find((item) => item.key === chatPickerField.fieldKey)
        if (!plugin || !field) return null
        return (
          <ChatPicker
            botId={botId}
            botName={botName}
            target="pluginChats"
            t={t}
            onClose={() => setChatPickerField(null)}
            onSelect={(chatId) => appendChatId(plugin, field, chatId)}
          />
        )
      })()}
    </>
  )
}

function renderInlineMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i}>{part.slice(1, -1)}</code>
    }
    return part
  })
}

export function PluginImportModal({
  onClose,
  onImported,
  notify,
  locale,
  t
}: {
  onClose: () => void
  onImported: (plugins: BridgePluginMeta[]) => void
  notify: (msg: string) => void
  locale: Locale
  t: Dictionary
}) {
  const isEn = locale === 'en'
  const [importMode, setImportMode] = useState<'code' | 'file'>('code')
  const [importPath, setImportPath] = useState('')
  const [importFileName, setImportFileName] = useState('my-custom-plugin.mjs')
  const [importCode, setImportCode] = useState('')
  const [importError, setImportError] = useState('')
  const [busy, setBusy] = useState(false)

  const handleImport = async () => {
    setImportError('')
    setBusy(true)
    try {
      const payload =
        importMode === 'file'
          ? { sourcePath: importPath.trim() }
          : { fileName: importFileName.trim(), code: importCode }
      const res = await requestWorker('plugins.import', payload)
      onImported(res.plugins)
      notify(`${isEn ? 'Installed plugin' : '已安装插件'}: ${res.plugin.name}`)
      onClose()
    } catch (err) {
      setImportError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title={isEn ? 'Import / Install Plugin' : '导入 / 安装外部插件'}
      onClose={onClose}
      dismissOnBackdrop
      style={{ maxHeight: 'min(86vh, 100%)' }}
    >
      <div class="fab-row-between">
        <strong style="font-size: 14.5px;">
          {isEn ? 'Import / Install Plugin' : '导入 / 安装外部插件'}
        </strong>
        <button type="button" class="fab-btn fab-btn-sm" onClick={onClose}>
          ✕
        </button>
      </div>

      <div class="fab-choice-grid">
        <button
          type="button"
          class={`fab-choice-card ${importMode === 'code' ? 'is-selected' : ''}`}
          onClick={() => setImportMode('code')}
        >
          <span class="fab-choice-title">{isEn ? 'Paste ESM Code' : '粘贴代码安装'}</span>
          <span class="fab-choice-desc">
            {isEn
              ? 'Save directly into ~/.feishu-connector/plugins/'
              : '直接写入 ~/.feishu-connector/plugins/ 并加载'}
          </span>
        </button>
        <button
          type="button"
          class={`fab-choice-card ${importMode === 'file' ? 'is-selected' : ''}`}
          onClick={() => setImportMode('file')}
        >
          <span class="fab-choice-title">{isEn ? 'Local File Path' : '本地文件导入'}</span>
          <span class="fab-choice-desc">
            {isEn ? 'Import a .mjs / .js plugin file' : '复制本机 .mjs / .js 插件文件并安装'}
          </span>
        </button>
      </div>

      {importMode === 'file' ? (
        <div class="fab-field">
          <label class="fab-label">{isEn ? 'Plugin File Path' : '插件文件路径'}</label>
          <input
            class="fab-input"
            value={importPath}
            placeholder="/path/to/my-plugin.mjs"
            onInput={(e) => setImportPath(e.currentTarget.value)}
          />
        </div>
      ) : (
        <>
          <div class="fab-field">
            <div class="fab-row-between">
              <label class="fab-label">{isEn ? 'File Name' : '文件名 (.mjs)'}</label>
              <button
                type="button"
                class="fab-btn fab-btn-ghost fab-btn-sm"
                onClick={() => {
                  setImportFileName('my-custom-plugin.mjs')
                  setImportCode(isEn ? PLUGIN_STARTER_TEMPLATE_EN : PLUGIN_STARTER_TEMPLATE)
                }}
              >
                {isEn ? 'Fill Starter Template' : '填入最小示例'}
              </button>
            </div>
            <input
              class="fab-input"
              value={importFileName}
              onInput={(e) => setImportFileName(e.currentTarget.value)}
            />
          </div>
          <div class="fab-field">
            <label class="fab-label">{isEn ? 'Plugin Code (ESM)' : '插件源码 (ESM)'}</label>
            <textarea
              class="fab-textarea"
              style="min-height: 180px;"
              value={importCode}
              placeholder="export default { meta: { id: '...', name: '...', ... }, onCommand(ctx) { ... } }"
              onInput={(e) => setImportCode(e.currentTarget.value)}
            />
          </div>
        </>
      )}

      {importError && <div class="fab-alert fab-alert-danger">{importError}</div>}

      <div class="fab-row-end">
        <button type="button" class="fab-btn" onClick={onClose}>
          {t.cancel}
        </button>
        <button
          type="button"
          class="fab-btn fab-btn-primary"
          disabled={busy || (importMode === 'file' ? !importPath.trim() : !importCode.trim())}
          onClick={() => void handleImport()}
        >
          {isEn ? 'Install' : '安装并启用'}
        </button>
      </div>
    </Modal>
  )
}

export function PluginDocsModal({
  onClose,
  notify,
  locale,
  t
}: {
  onClose: () => void
  notify: (msg: string) => void
  locale: Locale
  t: Dictionary
}) {
  const isEn = locale === 'en'
  const docMd = isEn ? PLUGIN_API_DOC_MD_EN : PLUGIN_API_DOC_MD

  const copyDocs = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(docMd)
        notify(t.copied)
        return
      }
    } catch {
      // Fallback for sandboxed webview iframes where Clipboard API is restricted
    }
    try {
      const ta = document.createElement('textarea')
      ta.value = docMd
      ta.setAttribute('readonly', '')
      ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(ta)
      notify(ok ? t.copied : 'Clipboard unavailable')
    } catch {
      notify('Clipboard unavailable')
    }
  }

  return (
    <Modal
      title={isEn ? 'Plugin SDK Docs' : '插件开发接口文档'}
      onClose={onClose}
      dismissOnBackdrop
      style={{ maxWidth: 600, maxHeight: 'min(84vh, 100%)', overflow: 'hidden', padding: 18 }}
    >
      <div class="fab-row-between" style="flex-shrink: 0;">
        <strong style="font-size: 14.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
          {isEn ? 'Plugin SDK Docs' : '插件开发接口文档'}
        </strong>
        <div style="display: flex; gap: 6px; flex-shrink: 0;">
          <button type="button" class="fab-btn fab-btn-sm" onClick={() => void copyDocs()}>
            {isEn ? 'Copy MD' : '复制 MD'}
          </button>
          <button type="button" class="fab-btn fab-btn-sm" onClick={onClose}>
            ✕
          </button>
        </div>
      </div>
      <div style="flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 14px; border-radius: 10px; border: 1px solid var(--fab-line); background: var(--fab-surface-subtle); font-size: 12.5px; line-height: 1.65;">
        {docMd.split(/(```[\s\S]*?```)/g).map((part, idx) => {
          if (part.startsWith('```') && part.endsWith('```')) {
            const code = part.replace(/^```[a-zA-Z]*\n?/, '').replace(/\n?```$/, '')
            return (
              <pre
                key={idx}
                style="margin: 8px 0; padding: 10px; border-radius: 8px; background: var(--orca-background); border: 1px solid var(--fab-line); font-family: var(--fab-mono); font-size: 11.5px; overflow-x: auto; white-space: pre;"
              >
                {code}
              </pre>
            )
          }
          return part.split('\n').map((line, li) => {
            const trimmed = line.trim()
            if (!trimmed) return <div key={`${idx}-${li}`} style="height: 6px;" />
            if (trimmed.startsWith('# ')) {
              return (
                <h3 key={`${idx}-${li}`} style="margin: 0 0 8px; font-size: 15px; font-weight: 700;">
                  {trimmed.slice(2)}
                </h3>
              )
            }
            if (trimmed.startsWith('## ')) {
              return (
                <h4 key={`${idx}-${li}`} style="margin: 12px 0 4px; font-size: 13.2px; font-weight: 650;">
                  {trimmed.slice(3)}
                </h4>
              )
            }
            if (trimmed.startsWith('### ')) {
              return (
                <h5 key={`${idx}-${li}`} style="margin: 9px 0 3px; font-size: 12.5px; font-weight: 650;">
                  {renderInlineMarkdown(trimmed.slice(4))}
                </h5>
              )
            }
            return (
              <div
                key={`${idx}-${li}`}
                style={`margin: 3px 0; word-break: break-word; ${trimmed.startsWith('- ') ? 'padding-left: 10px;' : ''}`}
              >
                {renderInlineMarkdown(trimmed)}
              </div>
            )
          })
        })}
      </div>
    </Modal>
  )
}
