import { useEffect, useMemo, useState } from 'preact/hooks'
import {
  DEFAULT_SYSTEM_PROMPT_EN,
  DEFAULT_SYSTEM_PROMPT_ZH,
  type AgentInfo,
  type BotCreateInput,
  type FeishuDomain,
  type OrcaEnvironmentOption,
  type QrAuthStartResult,
  type SafetyMode,
  type TestConnectionResult,
  type WorkspaceOption
} from '../../shared/types'
import type { Dictionary, Locale } from '../i18n'
import { requestWorker } from '../rpc'
import { CheckboxRow } from './CheckboxRow'
import { BotStrokeIcon } from './Icons'
import { Modal } from './Modal'
import { WorkspaceSelect } from './WorkspaceSelect'

interface AddBotWizardProps {
  t: Dictionary
  locale: Locale
  agents: AgentInfo[]
  environments: OrcaEnvironmentOption[]
  workspaces: WorkspaceOption[]
  defaultWorkspaceId: string
  defaultCwd: string
  onClose: () => void
  onTest: (input: { domain: FeishuDomain; appId: string; appSecret: string }) => Promise<TestConnectionResult>
  onCreate: (input: BotCreateInput) => Promise<void>
}

export function AddBotWizard({
  t,
  locale,
  agents,
  environments,
  workspaces,
  defaultWorkspaceId,
  defaultCwd,
  onClose,
  onTest,
  onCreate
}: AddBotWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [method, setMethod] = useState<'qr' | 'manual'>('qr')
  const [domain, setDomain] = useState<FeishuDomain>('feishu')
  const [appId, setAppId] = useState('')
  const [appSecret, setAppSecret] = useState('')
  const [verificationToken, setVerificationToken] = useState('')
  const [encryptKey, setEncryptKey] = useState('')

  // QR Onboarding state
  const [qrLoading, setQrLoading] = useState(false)
  const [qrInfo, setQrInfo] = useState<QrAuthStartResult | null>(null)
  const [qrStatusMsg, setQrStatusMsg] = useState('')
  const [qrError, setQrError] = useState('')
  const [authorizedUserOpenId, setAuthorizedUserOpenId] = useState('')

  // Manual test state
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<TestConnectionResult | null>(null)

  // Profile state (avatar strictly comes from Feishu authorization / testConnection)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [avatarDataUri, setAvatarDataUri] = useState<string | undefined>(undefined)
  const [botOpenId, setBotOpenId] = useState<string | undefined>(undefined)

  const [systemPrompt, setSystemPrompt] = useState(
    locale === 'zh' ? DEFAULT_SYSTEM_PROMPT_ZH : DEFAULT_SYSTEM_PROMPT_EN
  )
  const [contextDir, setContextDir] = useState('')
  const [environment, setEnvironment] = useState('local')
  // Empty means: inherit the selected workspace's creation-time agent.
  const [workspaceId, setWorkspaceId] = useState(defaultWorkspaceId)
  const [agentId, setAgentId] = useState('')
  const [model, setModel] = useState('')
  const [safetyMode, setSafetyMode] = useState<SafetyMode>('confirm')
  const [reactionEnabled, setReactionEnabled] = useState(true)
  const [enableNow, setEnableNow] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  const envWorkspaces = useMemo(
    () => workspaces.filter((w) => (w.environment || 'local') === (environment || 'local')),
    [workspaces, environment]
  )

  const selectedWorkspace = useMemo(
    () => envWorkspaces.find((w) => w.id === workspaceId) ?? workspaces.find((w) => w.id === workspaceId),
    [envWorkspaces, workspaces, workspaceId]
  )

  const startQrSession = async (targetDomain: FeishuDomain) => {
    if (qrInfo?.sessionId) {
      void requestWorker('bots.cancelQrAuth', { sessionId: qrInfo.sessionId }).catch(() => undefined)
    }
    setQrLoading(true)
    setQrError('')
    setQrStatusMsg('')
    setQrInfo(null)
    try {
      const res = await requestWorker('bots.startQrAuth', { domain: targetDomain })
      setQrInfo(res)
    } catch (err) {
      setQrError(err instanceof Error ? err.message : String(err))
    } finally {
      setQrLoading(false)
    }
  }

  useEffect(() => {
    if (step !== 2 || method !== 'qr') return
    void startQrSession(domain)
    return () => {
      setQrInfo((prev) => {
        if (prev?.sessionId) {
          void requestWorker('bots.cancelQrAuth', { sessionId: prev.sessionId }).catch(
            () => undefined
          )
        }
        return null
      })
    }
  }, [step, method, domain])

  useEffect(() => {
    const sub = window.orca.plugin.on('bridge.qrAuthUpdate', (evt) => {
      if (!qrInfo || evt.sessionId !== qrInfo.sessionId) return
      if (evt.status === 'domain_switched') {
        setQrStatusMsg(t.qrDomainSwitched)
      } else if (evt.status === 'error') {
        setQrError(evt.error)
      } else if (evt.status === 'success') {
        setDomain(evt.domain)
        setAppId(evt.appId)
        setAppSecret(evt.appSecret)
        if (evt.userOpenId) setAuthorizedUserOpenId(evt.userOpenId)
        if (evt.botName) setName(evt.botName)
        else setName(`Feishu Bot (${evt.appId.slice(0, 10)})`)
        if (evt.avatarDataUri) setAvatarDataUri(evt.avatarDataUri)
        if (evt.botOpenId) setBotOpenId(evt.botOpenId)
        setFormError('')
        setStep(3)
      }
    })
    return () => sub.dispose()
  }, [qrInfo?.sessionId, t.qrDomainSwitched])

  const handleTest = async () => {
    if (!appId.trim() || !appSecret.trim()) {
      setFormError(t.errRequired)
      return
    }
    setFormError('')
    setTesting(true)
    setTestResult(null)
    try {
      const res = await onTest({ domain, appId: appId.trim(), appSecret: appSecret.trim() })
      setTestResult(res)
      if (res.ok) {
        if (res.botName && !name.trim()) setName(res.botName)
        if (res.avatarDataUri) setAvatarDataUri(res.avatarDataUri)
        if (res.botOpenId) setBotOpenId(res.botOpenId)
      }
    } catch (err) {
      setTestResult({
        ok: false,
        error: err instanceof Error ? err.message : String(err)
      })
    } finally {
      setTesting(false)
    }
  }

  const handleNextFromStep2Manual = () => {
    if (!appId.trim() || !appSecret.trim()) {
      setFormError(t.errRequired)
      return
    }
    setFormError('')
    if (!name.trim()) {
      setName(testResult?.botName || `Feishu Bot (${appId.trim().slice(0, 10)})`)
    }
    setStep(3)
  }

  const handleCreate = async () => {
    if (!name.trim() || !appId.trim() || !appSecret.trim()) {
      setFormError(t.errRequired)
      return
    }
    setFormError('')
    setSubmitting(true)
    try {
      // Do NOT send large avatarDataUri over plugin.request (Orca caps request input at 64 KiB).
      // The worker already cached avatarDataUri & botOpenId by appId during QR auth / testConnection!
      const payload: BotCreateInput = {
        name: name.trim(),
        description: description.trim(),
        domain,
        appId: appId.trim(),
        appSecret: appSecret.trim(),
        enabled: enableNow,
        systemPrompt,
        contextDir: contextDir.trim(),
        agentId,
        model: model.trim(),
        environment: environment || 'local',
        workspaceId,
        cwd: workspaceId ? (selectedWorkspace?.path ?? defaultCwd) : '',
        reactionEnabled,
        safetyMode,
        ...(avatarDataUri && avatarDataUri.length <= 24_000 ? { avatarDataUri } : {}),
        ...(botOpenId ? { botOpenId } : {}),
        ...(verificationToken.trim() ? { verificationToken: verificationToken.trim() } : {}),
        ...(encryptKey.trim() ? { encryptKey: encryptKey.trim() } : {}),
        ...(authorizedUserOpenId
          ? {
              triggers: {
                allowUsers: [authorizedUserOpenId],
                adminUsers: [authorizedUserOpenId]
              }
            }
          : {})
      }
      await onCreate(payload)
      onClose()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal title={t.wizardTitle} onClose={onClose}>
      <div class="fab-row-between">
        <strong style="font-size: 14.5px">{t.wizardTitle}</strong>
        <button type="button" class="fab-btn fab-btn-sm" onClick={onClose}>
          ✕
        </button>
      </div>

      <div class="fab-stepper">
        <div class={`fab-stepper-item ${step === 1 ? 'is-active' : ''}`}>{t.wizardStepMethod}</div>
        <div class={`fab-stepper-item ${step === 2 ? 'is-active' : ''}`}>{t.wizardStepCreds}</div>
        <div class={`fab-stepper-item ${step === 3 ? 'is-active' : ''}`}>{t.wizardStepProfile}</div>
      </div>

      {step === 1 && (
        <>
          <div class="fab-choice-grid">
            <button
              type="button"
              class={`fab-choice-card ${method === 'qr' ? 'is-selected' : ''}`}
              onClick={() => setMethod('qr')}
            >
              <strong>{t.methodQrTitle}</strong>
              <span class="fab-hint">{t.methodQrDesc}</span>
            </button>
            <button
              type="button"
              class={`fab-choice-card ${method === 'manual' ? 'is-selected' : ''}`}
              onClick={() => setMethod('manual')}
            >
              <strong>{t.methodManualTitle}</strong>
              <span class="fab-hint">{t.methodManualDesc}</span>
            </button>
          </div>

          <div class="fab-row-end">
            <button type="button" class="fab-btn" onClick={onClose}>
              {t.cancel}
            </button>
            <button type="button" class="fab-btn fab-btn-primary" onClick={() => setStep(2)}>
              {t.next}
            </button>
          </div>
        </>
      )}

      {step === 2 && method === 'qr' && (
        <>
          <div class="fab-field">
            <label class="fab-label">{t.domain}</label>
            <select
              class="fab-select"
              value={domain}
              onChange={(e) => setDomain((e.currentTarget.value as FeishuDomain) || 'feishu')}
            >
              <option value="feishu">{t.domainFeishu}</option>
              <option value="lark">{t.domainLark}</option>
            </select>
          </div>

          <div class="fab-qr-card">
            <strong>{t.qrWaitingTitle}</strong>
            <span class="fab-hint">{t.qrWaitingHint}</span>

            {qrLoading && <div class="fab-hint">{t.qrLoading}</div>}

            {!qrLoading && qrInfo && (
              <>
                <img class="fab-qr-img" src={qrInfo.qrDataUri} alt="Feishu QR Code" />
                <div class="fab-equal-actions">
                  <button
                    type="button"
                    class="fab-btn fab-btn-primary"
                    disabled={!window.orca?.shell?.openExternal}
                    onClick={() => {
                      if (window.orca?.shell?.openExternal) {
                        void window.orca.shell.openExternal(qrInfo.authUrl)
                      }
                    }}
                  >
                    {t.qrOpenBrowser} ↗
                  </button>
                  <button
                    type="button"
                    class="fab-btn"
                    onClick={() => {
                      void navigator.clipboard?.writeText(qrInfo.authUrl)
                      setQrStatusMsg(t.copied)
                    }}
                  >
                    {t.qrCopyLink}
                  </button>
                  <button
                    type="button"
                    class="fab-btn"
                    onClick={() => void startQrSession(domain)}
                  >
                    {t.qrRefresh}
                  </button>
                </div>
              </>
            )}

            {qrStatusMsg && <div class="fab-hint">{qrStatusMsg}</div>}
            {qrError && <div class="fab-error-text">{qrError}</div>}
          </div>

          <div class="fab-row-between">
            <button type="button" class="fab-btn" onClick={() => setStep(1)}>
              {t.back}
            </button>
            <button type="button" class="fab-btn" onClick={() => setMethod('manual')}>
              {t.methodManualTitle}
            </button>
          </div>
        </>
      )}

      {step === 2 && method === 'manual' && (
        <>
          <div class="fab-field">
            <label class="fab-label">{t.domain}</label>
            <select
              class="fab-select"
              value={domain}
              onChange={(e) => setDomain((e.currentTarget.value as FeishuDomain) || 'feishu')}
            >
              <option value="feishu">{t.domainFeishu}</option>
              <option value="lark">{t.domainLark}</option>
            </select>
          </div>

          <div class="fab-field">
            <label class="fab-label">{t.appId} *</label>
            <input
              class="fab-input"
              type="text"
              value={appId}
              placeholder="cli_a1b2c3d4e5f6..."
              onInput={(e) => setAppId(e.currentTarget.value)}
            />
            {appId.trim().length > 0 && !appId.trim().startsWith('cli_') && (
              <span class="fab-hint">{t.errAppIdFormat}</span>
            )}
          </div>

          <div class="fab-field">
            <label class="fab-label">{t.appSecret} *</label>
            <input
              class="fab-input"
              type="password"
              value={appSecret}
              placeholder={t.appSecretPlaceholderNew}
              onInput={(e) => setAppSecret(e.currentTarget.value)}
            />
            <span class="fab-hint">{t.appSecretHint}</span>
          </div>

          <div class="fab-field-row">
            <div class="fab-field">
              <label class="fab-label">{t.verificationToken}</label>
              <input
                class="fab-input"
                type="password"
                value={verificationToken}
                onInput={(e) => setVerificationToken(e.currentTarget.value)}
              />
            </div>
            <div class="fab-field">
              <label class="fab-label">{t.encryptKey}</label>
              <input
                class="fab-input"
                type="password"
                value={encryptKey}
                onInput={(e) => setEncryptKey(e.currentTarget.value)}
              />
            </div>
          </div>

          {testResult && (
            <div class={`fab-alert ${testResult.ok ? '' : 'fab-alert-danger'}`}>
              {testResult.ok ? (
                <div style="display: flex; align-items: center; gap: 10px;">
                  <div class="fab-avatar">
                    {testResult.avatarDataUri ? (
                      <img src={testResult.avatarDataUri} alt={testResult.botName || ''} />
                    ) : (
                      <BotStrokeIcon size={17} />
                    )}
                  </div>
                  <div>
                    <strong>{t.testSuccess}</strong>
                    <div class="fab-hint">{testResult.botName}</div>
                  </div>
                </div>
              ) : (
                <div>
                  <strong>{t.testFailed}: </strong>
                  <span>{testResult.error}</span>
                </div>
              )}
            </div>
          )}

          {formError && <div class="fab-error-text">{formError}</div>}

          <div class="fab-row-between">
            <button
              type="button"
              class="fab-btn"
              disabled={testing || !appId.trim() || !appSecret.trim()}
              onClick={handleTest}
            >
              {testing ? t.testing : t.testConnection}
            </button>
            <div class="fab-row-end">
              <button type="button" class="fab-btn" onClick={() => setStep(1)}>
                {t.back}
              </button>
              <button
                type="button"
                class="fab-btn fab-btn-primary"
                onClick={handleNextFromStep2Manual}
              >
                {t.next}
              </button>
            </div>
          </div>
        </>
      )}

      {step === 3 && (
        <>
          <div style="display: flex; align-items: center; gap: 12px;">
            <div class="fab-avatar" style="width: 40px; height: 40px;">
              {avatarDataUri ? (
                <img src={avatarDataUri} alt={name || 'Bot'} />
              ) : (
                <BotStrokeIcon size={19} />
              )}
            </div>
            <div class="fab-field" style="flex: 1;">
              <label class="fab-label">{t.botName} *</label>
              <input
                class="fab-input"
                type="text"
                value={name}
                onInput={(e) => setName(e.currentTarget.value)}
              />
            </div>
          </div>

          <div class="fab-field">
            <label class="fab-label">{t.botDesc}</label>
            <input
              class="fab-input"
              type="text"
              value={description}
              placeholder={t.botDescPlaceholder}
              onInput={(e) => setDescription(e.currentTarget.value)}
            />
          </div>

          <div class="fab-field">
            <label class="fab-label">{t.environmentLabel}</label>
            <select
              class="fab-select"
              value={environment}
              onChange={(e) => {
                const nextEnv = e.currentTarget.value || 'local'
                setEnvironment(nextEnv)
                const nextList = workspaces.filter((w) => (w.environment || 'local') === nextEnv)
                const first = nextList.find((w) => w.isActive) ?? nextList[0]
                setWorkspaceId(first?.id ?? '')
                setAgentId('')
              }}
            >
              {(environments.length > 0
                ? environments
                : [{ id: 'local', name: 'local', kind: 'local' as const, connected: true }]
              ).map((env) => (
                <option key={env.id} value={env.id}>
                  {env.id === 'local'
                    ? t.environmentLocal
                    : `${env.name} (${env.kind === 'ssh' ? t.environmentSsh : t.environmentRemote} · ${env.connected ? t.environmentConnected : t.environmentOffline})`}
                </option>
              ))}
            </select>
            <span class="fab-hint">{t.environmentHint}</span>
          </div>

          <div class="fab-field">
            <label class="fab-label" for="fab-wizard-workspace">{t.workspaceLabel}</label>
            <WorkspaceSelect
              id="fab-wizard-workspace"
              workspaces={envWorkspaces}
              value={workspaceId}
              t={t}
              onChange={setWorkspaceId}
            />
            <span class="fab-hint">
              {selectedWorkspace
                ? `${t.workspacePath}: ${selectedWorkspace.path}`
                : t.followActiveWorkspaceHint}
            </span>
          </div>

          <div class="fab-field">
            <label class="fab-label">{t.selectedAgent}</label>
            <select
              class="fab-select"
              value={agentId}
              onChange={(e) => setAgentId(e.currentTarget.value)}
            >
              <option value="">
                {t.followWorkspaceAgent}
                {selectedWorkspace?.defaultAgentId
                  ? ` (${agents.find((a) => a.id === selectedWorkspace.defaultAgentId)?.displayName ?? selectedWorkspace.defaultAgentId})`
                  : ''}
              </option>
              {agents.map((ag) => (
                <option key={ag.id} value={ag.id} disabled={!ag.available}>
                  {ag.displayName}
                  {!ag.available ? ` (${t.agentUnavailable})` : ''}
                </option>
              ))}
            </select>
            <span class="fab-hint">{t.workspaceInheritHint}</span>
          </div>

          <div class="fab-field">
            <label class="fab-label">{t.modelLabel}</label>
            <input
              class="fab-input"
              value={model}
              placeholder={t.modelPlaceholder}
              onInput={(e) => setModel(e.currentTarget.value)}
            />
            <span class="fab-hint">{t.modelHint}</span>
          </div>

          <div class="fab-field">
            <label class="fab-label">{t.systemPrompt}</label>
            <textarea
              class="fab-textarea"
              value={systemPrompt}
              placeholder={t.systemPromptPlaceholder}
              onInput={(e) => setSystemPrompt(e.currentTarget.value)}
            />
            <span class="fab-hint">{t.systemPromptHint}</span>
          </div>

          <div class="fab-field">
            <label class="fab-label">{t.contextDir}</label>
            <input
              class="fab-input"
              value={contextDir}
              placeholder={t.contextDirPlaceholder}
              onInput={(e) => setContextDir(e.currentTarget.value)}
            />
            <span class="fab-hint">{t.contextDirHint}</span>
          </div>

          <div class="fab-field">
            <label class="fab-label">{t.safetySection}</label>
            <select
              class="fab-select"
              value={safetyMode}
              onChange={(e) => setSafetyMode(e.currentTarget.value as SafetyMode)}
            >
              <option value="confirm">{t.safetyConfirm}</option>
              <option value="read-only">{t.safetyReadOnly}</option>
              <option value="full">{t.safetyFull}</option>
            </select>
          </div>

          <div class="fab-setting-list">
            <CheckboxRow
              checked={reactionEnabled}
              onChange={setReactionEnabled}
              label={t.reactionEnabled}
              hint={t.reactionEnabledHint}
            />
            <CheckboxRow
              checked={enableNow}
              onChange={setEnableNow}
              label={t.enableNow}
            />
          </div>

          {formError && <div class="fab-error-text">{formError}</div>}

          <div class="fab-row-between">
            <button type="button" class="fab-btn" onClick={() => setStep(2)}>
              {t.back}
            </button>
            <button
              type="button"
              class="fab-btn fab-btn-primary"
              disabled={submitting}
              onClick={handleCreate}
            >
              {submitting ? t.saving : t.finishCreate}
            </button>
          </div>
        </>
      )}
    </Modal>
  )
}
