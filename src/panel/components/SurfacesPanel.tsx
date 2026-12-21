import type { BotView, ConnectorSurfaces } from '../../shared/types'
import type { Dictionary } from '../i18n'
import { RefreshStrokeIcon } from './Icons'

function statusText(bot: BotView, t: Dictionary): string {
  switch (bot.runtime.state) {
    case 'connected':
      return t.statusConnected
    case 'connecting':
      return t.statusConnecting
    case 'reconnecting':
      return t.statusReconnecting
    case 'error':
      return t.statusError
    default:
      return t.statusStopped
  }
}

export function SurfacesPanel({
  t,
  surfaces,
  pluginBots,
  loading,
  onRefresh,
  onOpenQr
}: {
  t: Dictionary
  surfaces: ConnectorSurfaces | null
  pluginBots: BotView[]
  loading: boolean
  onRefresh: () => void
  onOpenQr: () => void
}) {
  return (
    <div class="fab-surfaces">
      <div class="fab-card">
        <div class="fab-card-header">
          <h3 class="fab-card-title">{t.surfacesTitle}</h3>
          <button type="button" class="fab-btn fab-btn-sm" onClick={onRefresh} disabled={loading}>
            <RefreshStrokeIcon />
            <span>{t.surfacesRefresh}</span>
          </button>
        </div>
        <p class="fab-card-desc">{t.surfacesHint}</p>
        {surfaces?.errors?.length ? (
          <div class="fab-alert fab-alert-warn" role="status">
            {surfaces.errors.join(' · ')}
          </div>
        ) : null}
      </div>

      <div class="fab-card">
        <div class="fab-card-header">
          <h3 class="fab-card-title">{t.surfacesHome}</h3>
        </div>
        {surfaces?.bots.length ? (
          surfaces.bots.map((bot) => (
            <div class="fab-setting-row" key={bot.id}>
              <div class="fab-checkbox-text">
                <strong>{bot.name}</strong>
                <div class="fab-muted">
                  {bot.agent || '—'} · {bot.paused ? t.statusStopped : t.statusConnected} · {bot.homeChats}
                </div>
                <div class="fab-muted">
                  {t.surfacesBoundProject}: {bot.boundProject || bot.folder || '—'}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div class="fab-empty-inline">{t.surfacesNoBots}</div>
        )}

        <div class="fab-row-between fab-surfaces-heading">
          <strong>{t.surfacesAutomations}</strong>
        </div>
        {surfaces?.automations.length ? (
          surfaces.automations.map((item) => (
            <div class="fab-setting-row" key={item.id}>
              <div class="fab-checkbox-text">
                <strong>{item.name}</strong>
                <div class="fab-muted">
                  {item.enabled ? t.statusConnected : t.statusStopped} · {item.rrule || '—'}
                </div>
                <div class="fab-muted">
                  {item.workspaceId || item.projectId || '—'}
                  {item.lastRunStatus ? ` · ${item.lastRunStatus}` : ''}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div class="fab-empty-inline">{t.surfacesNoAutomations}</div>
        )}

        <div class="fab-row-between fab-surfaces-heading">
          <strong>{t.surfacesItems}</strong>
        </div>
        {surfaces?.items.length ? (
          surfaces.items.map((item) => (
            <div class="fab-setting-row" key={item.automationId}>
              <div class="fab-checkbox-text">
                <strong>{item.automationId}</strong>
                <div class="fab-muted">{item.lastRunStatus || '—'}</div>
              </div>
            </div>
          ))
        ) : (
          <div class="fab-empty-inline">{t.surfacesNoAutomations}</div>
        )}

        <div class="fab-row-between fab-surfaces-heading">
          <strong>{t.surfacesScans}</strong>
        </div>
        {surfaces?.scans.length ? (
          surfaces.scans.map((item) => (
            <div class="fab-setting-row" key={item.id}>
              <div class="fab-checkbox-text">
                <strong>{item.name}</strong>
                <div class="fab-muted">{item.rrule}</div>
              </div>
            </div>
          ))
        ) : (
          <div class="fab-empty-inline">{t.surfacesNoScans}</div>
        )}
      </div>

      <div class="fab-card">
        <div class="fab-card-header">
          <h3 class="fab-card-title">{t.surfacesPlugin}</h3>
        </div>
        <div class="fab-row-between fab-surfaces-heading">
          <strong>{t.surfacesPluginBots}</strong>
          <button type="button" class="fab-btn fab-btn-sm" onClick={onOpenQr}>
            {t.surfacesOpenQr}
          </button>
        </div>
        {pluginBots.length ? (
          pluginBots.map((bot) => (
            <div class="fab-setting-row" key={bot.config.id}>
              <div class="fab-checkbox-text">
                <strong>{bot.config.name}</strong>
                <div class="fab-muted">
                  {statusText(bot, t)} · {bot.config.workspaceId || bot.config.cwd || '—'}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div class="fab-empty-inline">{t.surfacesPluginEmpty}</div>
        )}
      </div>

      <div class="fab-card">
        <div class="fab-card-header">
          <h3 class="fab-card-title">{t.surfacesLark}</h3>
        </div>
        <p class="fab-card-desc">
          {surfaces?.larkCli.installed ? t.surfacesLarkReady : t.surfacesLarkMissing}
        </p>
        {surfaces?.larkCli.installed ? (
          <div class="fab-setting-row">
            <div class="fab-checkbox-text">
              <strong>{surfaces.larkCli.binaryPath}</strong>
              <div class="fab-muted">{surfaces.larkCli.version || '—'}</div>
            </div>
          </div>
        ) : null}
        {(surfaces?.larkCli.actions ?? []).map((action) => (
          <div class="fab-setting-row" key={action.id}>
            <div class="fab-checkbox-text">
              <strong>{action.id}</strong>
              <div class="fab-muted">{action.command}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
