import { readFile } from 'node:fs/promises'
import path from 'node:path'

export const PLUGIN_REPO_TAGS_URL = 'https://api.github.com/repos/Hehua-Fan/feishu-connector/git/refs/tags'
export const PLUGIN_RELEASES_URL = 'https://github.com/Hehua-Fan/feishu-connector/releases'

export interface PluginUpdateInfo {
  currentVersion: string
  latestVersion?: string
  hasUpdate: boolean
  releaseUrl?: string
  checkedAt: number
  error?: string
}

function parseStableSemver(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const m = /^v?((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.exec(
    value.trim()
  )
  return m?.[1]
}

export function isNewerVersion(current: string, candidate: unknown): string | undefined {
  const cur = parseStableSemver(current)
  const cand = parseStableSemver(candidate)
  if (!cur || !cand) return undefined
  const curParts = cur.split('.').map((p) => BigInt(p))
  const candParts = cand.split('.').map((p) => BigInt(p))
  for (let i = 0; i < 3; i += 1) {
    if (candParts[i]! !== curParts[i]!) {
      return candParts[i]! > curParts[i]! ? cand : undefined
    }
  }
  return undefined
}

export function pickLatestVersion(current: string, tags: readonly string[]): string | undefined {
  let best: string | undefined
  for (const tag of tags) {
    const raw = tag.replace(/^refs\/tags\//, '')
    const newer = isNewerVersion(best ?? current, raw)
    if (newer) best = newer
  }
  return best
}

export async function readInstalledVersion(pluginDir: string): Promise<string> {
  try {
    const raw = await readFile(path.join(pluginDir, 'orca-plugin.json'), 'utf8')
    const parsed = JSON.parse(raw) as { version?: unknown }
    return typeof parsed.version === 'string' && parsed.version.trim()
      ? parsed.version.trim()
      : '0.0.0'
  } catch {
    return '0.0.0'
  }
}

export async function checkPluginUpdate(params: {
  currentVersion: string
  signal?: AbortSignal
  fetchImpl?: typeof fetch
}): Promise<PluginUpdateInfo> {
  const checkedAt = Date.now()
  if (!PLUGIN_REPO_TAGS_URL) {
    return {
      currentVersion: params.currentVersion,
      latestVersion: params.currentVersion,
      hasUpdate: false,
      checkedAt
    }
  }
  const doFetch = params.fetchImpl ?? fetch
  try {
    const res = await doFetch(PLUGIN_REPO_TAGS_URL, {
      headers: {
        accept: 'application/vnd.github+json',
        'user-agent': 'feishu-connector'
      },
      signal: params.signal ?? AbortSignal.timeout(10_000)
    })
    if (!res.ok) {
      return {
        currentVersion: params.currentVersion,
        hasUpdate: false,
        checkedAt,
        error: `HTTP ${res.status}`
      }
    }
    const data = (await res.json()) as unknown
    const refs = Array.isArray(data)
      ? data
          .map((item) => (item && typeof item === 'object' ? (item as { ref?: unknown }).ref : undefined))
          .filter((r): r is string => typeof r === 'string')
      : []
    const latestVersion = pickLatestVersion(params.currentVersion, refs)
    if (latestVersion) {
      return {
        currentVersion: params.currentVersion,
        latestVersion,
        hasUpdate: true,
        releaseUrl: `${PLUGIN_RELEASES_URL}v${latestVersion}`,
        checkedAt
      }
    }
    return {
      currentVersion: params.currentVersion,
      latestVersion: params.currentVersion,
      hasUpdate: false,
      checkedAt
    }
  } catch (err) {
    return {
      currentVersion: params.currentVersion,
      hasUpdate: false,
      checkedAt,
      error: err instanceof Error ? err.message : String(err)
    }
  }
}
