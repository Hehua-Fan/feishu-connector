import { randomUUID } from 'node:crypto'
import { unlink, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { spawnCli } from './cliRunner'
import { resolveOrcaBinary } from './orcaSessionRunner'

export interface ShareOrcaArtifactParams {
  title: string
  markdown: string
  signal?: AbortSignal
}

export interface SharedOrcaArtifact {
  url: string
  id?: string
}

const DEFAULT_SHARE_TIMEOUT_MS = 30_000

function sanitizeFilename(title: string): string {
  const cleaned = title
    .replace(/[^a-zA-Z0-9\u4e00-\u9fff_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
  return cleaned || 'reply'
}

function extractShareResult(stdout: string): SharedOrcaArtifact | null {
  const trimmed = stdout.trim()
  if (!trimmed) return null

  try {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>
    const candidate =
      parsed.result && typeof parsed.result === 'object' && !Array.isArray(parsed.result)
        ? (parsed.result as Record<string, unknown>)
        : parsed

    const url =
      (typeof candidate.url === 'string' && candidate.url) ||
      (typeof candidate.shareUrl === 'string' && candidate.shareUrl) ||
      (typeof candidate.link === 'string' && candidate.link) ||
      ''
    if (url) {
      const id =
        (typeof candidate.id === 'string' && candidate.id) ||
        (typeof candidate.artifactId === 'string' && candidate.artifactId) ||
        undefined
      return id ? { url, id } : { url }
    }
  } catch {
    // Fall through to plain-text URL extraction
  }

  const urlMatch = trimmed.match(/https?:\/\/[^\s"'<>]+/)
  if (urlMatch) {
    return { url: urlMatch[0] }
  }
  return null
}

/**
 * Publishes a Markdown document via `orca artifacts share <file> --json`.
 * Returns `{ url, id? }` on success, or `null` if unavailable or on any failure.
 */
export async function shareOrcaArtifact(
  params: ShareOrcaArtifactParams
): Promise<SharedOrcaArtifact | null> {
  const orcaBin = await resolveOrcaBinary()
  if (!orcaBin) return null

  const title = params.title.trim() || 'Feishu Connector Reply'
  const body = params.markdown.trim()
  if (!body) return null

  const content = /^#\s/.test(body) ? body : `# ${title}\n\n${body}\n`
  const tmpFile = path.join(
    os.tmpdir(),
    `fab-artifact-${sanitizeFilename(title)}-${randomUUID().slice(0, 8)}.md`
  )

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), DEFAULT_SHARE_TIMEOUT_MS)
  const onExternalAbort = () => controller.abort()
  if (params.signal) {
    if (params.signal.aborted) {
      clearTimeout(timer)
      return null
    }
    params.signal.addEventListener('abort', onExternalAbort, { once: true })
  }

  try {
    await writeFile(tmpFile, content, 'utf8')
    const res = await spawnCli({
      binaryPath: orcaBin,
      args: ['artifacts', 'share', tmpFile, '--json'],
      signal: controller.signal
    })
    if (res.aborted || res.exitCode !== 0) return null
    return extractShareResult(res.stdout)
  } catch {
    return null
  } finally {
    clearTimeout(timer)
    params.signal?.removeEventListener('abort', onExternalAbort)
    await unlink(tmpFile).catch(() => undefined)
  }
}
