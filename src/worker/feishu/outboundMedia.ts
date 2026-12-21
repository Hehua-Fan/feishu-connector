import { constants as fsConstants } from 'node:fs'
import { lstat, open, realpath } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type * as Lark from '@larksuiteoapi/node-sdk'
import type { LogStore } from '../store/logStore'
import { maskCodeSpans } from './codeMask'

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp'])
const MAX_IMAGE_BYTES = 10 * 1024 * 1024
const MAX_FILE_BYTES = 30 * 1024 * 1024
const MAX_UPLOADS_PER_REPLY = 5

export type FeishuUploadFileType = 'opus' | 'mp4' | 'pdf' | 'doc' | 'xls' | 'ppt' | 'stream'

export interface UploadedReplyImage {
  imageKey: string
  alt: string
  localPath: string
}

export interface UploadedReplyFile {
  fileKey: string
  fileName: string
  localPath: string
}

export interface OutboundMediaResult {
  cleanedText: string
  uploadedImages: UploadedReplyImage[]
  uploadedFiles: UploadedReplyFile[]
  rejectedPaths: string[]
}

export function inferFeishuFileType(fileName: string): FeishuUploadFileType {
  const ext = path.extname(fileName).toLowerCase()
  switch (ext) {
    case '.pdf':
      return 'pdf'
    case '.doc':
    case '.docx':
      return 'doc'
    case '.xls':
    case '.xlsx':
      return 'xls'
    case '.ppt':
    case '.pptx':
      return 'ppt'
    case '.mp4':
      return 'mp4'
    case '.opus':
      return 'opus'
    default:
      return 'stream'
  }
}

/**
 * Builds the `[FEISHU_FILE_OUTPUT]` instruction injected on the first turn of a
 * Feishu session so the agent knows how to send local files/images when needed.
 */
export function buildFeishuFileOutputInstruction(outputDir: string): string {
  return [
    '[FEISHU_FILE_OUTPUT]',
    `如需向用户发送文件或图片（纯文字能说清则无需发），先写入 \`${outputDir}\`（目录外文件会被拦截），在回复最末尾附以下 XML（不要放代码块内，≤30MB，单轮最多 5 个；图片会自动按图展示）：`,
    '<files>',
    `<file name="展示名.ext">${outputDir}/文件名.ext</file>`,
    '</files>',
    '[/FEISHU_FILE_OUTPUT]'
  ].join('\n')
}

/** Concise one-line reminder on follow-up turns so output_dir is never forgotten after compaction. */
export function buildFeishuFileOutputFollowUpHint(outputDir: string): string {
  return `[FEISHU_FILE_OUTPUT] 文件/图片输出目录：\`${outputDir}\`，需发送时末尾附 \`<files><file name="名">路径</file></files>\`（无需发则忽略）。 [/FEISHU_FILE_OUTPUT]`
}

/**
 * Strips complete or in-progress `<files>...</files>` / `<file>...</file>` tags
 * from streaming output so raw XML never flashes in Feishu cards.
 */
export function stripStreamingOutboundFilesXml(text: string): string {
  if (!text) return text
  return text
    .replace(/```(?:xml)?\s*<files>[\s\S]*?<\/files>\s*```/gi, '')
    .replace(/<files>[\s\S]*?<\/files>/gi, '')
    .replace(/```(?:xml)?\s*<files>[\s\S]*$/i, '')
    .replace(/<files>[\s\S]*$/i, '')
    .replace(/<file\b(?:\s+[^>]*)?>[\s\S]*?<\/file>/gi, '')
    .replace(/<file\b(?:\s+[^>]*)?>[\s\S]*$/i, '')
    .trimEnd()
}

/**
 * Verifies that `candidatePath` resolves (after symlink resolution via realpath)
 * strictly inside at least one directory in `allowedDirs`.
 * Returns the canonical real path if allowed, or null if outside / nonexistent.
 */
const SENSITIVE_DIR_SEGMENTS = new Set([
  '.ssh',
  '.aws',
  '.gnupg',
  '.kube',
  '.git',
  'keychains'
])

const SENSITIVE_BASENAME_RE =
  /^(?:\.env(?:\..+)?|id_(?:rsa|dsa|ecdsa|ed25519)(?:\.pub)?|\.netrc|\.npmrc|credentials\.json|bots\.json|open-runs\.json|runtime\.json|settings\.json)$/i

const SENSITIVE_EXT_RE = /\.(?:pem|key|p12|pfx|kdbx|keystore|jks)$/i

/** Blocks sensitive credential/config directories and secret files on outbound upload. */
export function isSensitiveCredentialPath(candidatePath: string): boolean {
  const normalized = candidatePath.replace(/\\/g, '/')
  if (/^\/(?:etc|proc|sys|dev)(?:\/|$)/i.test(normalized)) return true
  if (
    (normalized.includes('/.feishu-connector/') || normalized.includes('/.feishu-agent-bridge/')) &&
    /\/(?:bots|open-runs)\.json$/i.test(normalized)
  ) {
    return true
  }
  const segments = normalized.split('/').filter(Boolean)
  for (const seg of segments) {
    if (SENSITIVE_DIR_SEGMENTS.has(seg.toLowerCase())) return true
  }
  const base = path.basename(candidatePath)
  if (SENSITIVE_BASENAME_RE.test(base) || SENSITIVE_EXT_RE.test(base)) return true
  return false
}

/**
 * Single-handle TOCTOU-safe read: opens with `O_NOFOLLOW | O_NONBLOCK`, verifies
 * the opened descriptor matches `lstat` (`dev`/`ino`), checks regular-file &
 * size bounds on the fd itself, and reads bytes strictly from that descriptor.
 */
export async function readVerifiedRegularFile(
  candidatePath: string,
  maxBytes: number
): Promise<Buffer | null> {
  if (isSensitiveCredentialPath(candidatePath)) return null
  const lst = await lstat(candidatePath).catch(() => null)
  if (!lst || lst.isSymbolicLink() || !lst.isFile()) return null

  const flags =
    fsConstants.O_RDONLY |
    (fsConstants.O_NOFOLLOW ?? 0) |
    (fsConstants.O_NONBLOCK ?? 0)
  let handle: Awaited<ReturnType<typeof open>> | null = null
  try {
    handle = await open(candidatePath, flags)
    const fst = await handle.stat()
    if (!fst.isFile() || fst.size <= 0 || fst.size > maxBytes) return null
    if (fst.dev !== lst.dev || fst.ino !== lst.ino) return null

    const buf = Buffer.allocUnsafe(fst.size)
    let offset = 0
    while (offset < fst.size) {
      const { bytesRead } = await handle.read(buf, offset, fst.size - offset, offset)
      if (bytesRead <= 0) break
      offset += bytesRead
    }
    if (offset === 0 || offset > maxBytes) return null
    return offset === fst.size ? buf : buf.subarray(0, offset)
  } catch {
    return null
  } finally {
    await handle?.close().catch(() => undefined)
  }
}

export async function resolveAllowedMediaPath(
  candidatePath: string,
  allowedDirs: string[]
): Promise<string | null> {
  if (!candidatePath || allowedDirs.length === 0) return null
  if (isSensitiveCredentialPath(candidatePath)) return null

  let realCandidate: string
  try {
    realCandidate = await realpath(candidatePath)
  } catch {
    return null
  }
  if (isSensitiveCredentialPath(realCandidate)) return null

  for (const rawDir of allowedDirs) {
    const trimmed = rawDir.trim()
    if (!trimmed) continue
    let realRoot: string
    try {
      realRoot = await realpath(trimmed)
    } catch {
      continue
    }
    const rel = path.relative(realRoot, realCandidate)
    if (rel && !rel.startsWith('..') && !path.isAbsolute(rel)) {
      return realCandidate
    }
  }
  return null
}

function normalizeCandidateFilePath(raw: string, baseDir?: string): string | null {
  let target = raw.trim()
  if (!target) return null
  if (target.startsWith('http://') || target.startsWith('https://') || target.startsWith('data:')) {
    return null
  }
  if (target.startsWith('file://')) {
    try {
      target = fileURLToPath(target)
    } catch {
      target = target.slice('file://'.length)
    }
  }
  if (!path.isAbsolute(target)) {
    if (!baseDir) return null
    return path.resolve(baseDir, target)
  }
  return path.resolve(target)
}

function extractOutboundFileEntries(
  replyText: string,
  baseDir?: string
): Array<{ fullPath: string; fileName: string }> {
  const results: Array<{ fullPath: string; fileName: string }> = []
  const seen = new Set<string>()
  const masked = maskCodeSpans(replyText)
  const fileTagRe = /<file\b(?:\s+[^>]*?\bname\s*=\s*(?:"([^"]+)"|'([^']+)'))?[^>]*>([\s\S]*?)<\/file>/gi
  let match: RegExpExecArray | null
  while ((match = fileTagRe.exec(masked)) !== null) {
    const rawMatch = replyText.slice(match.index, match.index + match[0].length)
    const innerMatch = /<file\b(?:\s+[^>]*?\bname\s*=\s*(?:"([^"]+)"|'([^']+)'))?[^>]*>([\s\S]*?)<\/file>/i.exec(rawMatch)
    if (!innerMatch) continue
    const customName = (innerMatch[1] ?? innerMatch[2] ?? '').trim()
    const rawPath = (innerMatch[3] ?? '').trim().replace(/^['"`]|['"`]$/g, '')
    const resolved = normalizeCandidateFilePath(rawPath, baseDir)
    if (!resolved || seen.has(resolved)) continue
    seen.add(resolved)
    const fallbackName = path.basename(resolved)
    const safeCustomName = customName ? path.basename(customName) : ''
    results.push({
      fullPath: resolved,
      fileName: safeCustomName || fallbackName
    })
  }
  return results
}

export async function extractAndUploadAgentMedia(params: {
  client: Lark.Client
  chatId: string
  replyToMessageId?: string
  replyInThread?: boolean
  replyText: string
  cwd?: string
  /**
   * Security boundary: ONLY files whose canonical realpath lies strictly inside
   * one of these session-scoped output/media directories may be read & uploaded.
   * When omitted or empty, no local files are uploaded (fail-closed).
   */
  allowedMediaDirs?: string[]
  /** Convenience single-directory form of allowedMediaDirs. */
  allowedMediaDir?: string
  /** Optional task ID used to derive idempotent Feishu message UUIDs. */
  taskId?: string
  logs: LogStore
  botId: string
}): Promise<OutboundMediaResult> {
  const { client, replyText, cwd, logs, botId } = params
  if (!replyText) {
    return { cleanedText: replyText, uploadedImages: [], uploadedFiles: [], rejectedPaths: [] }
  }

  const allowedDirs: string[] = [
    ...(params.allowedMediaDirs ?? []),
    ...(params.allowedMediaDir ? [params.allowedMediaDir] : [])
  ]
    .map((d) => d.trim())
    .filter(Boolean)

  // Fail-closed: if no allowed session media directory is configured, do not upload any local files.
  if (allowedDirs.length === 0) {
    return {
      cleanedText: stripStreamingOutboundFilesXml(replyText),
      uploadedImages: [],
      uploadedFiles: [],
      rejectedPaths: []
    }
  }

  const baseDir = allowedDirs[0] ?? cwd
  const fileEntries = extractOutboundFileEntries(replyText, baseDir)
  const cleanedText = stripStreamingOutboundFilesXml(replyText)

  if (fileEntries.length === 0) {
    return { cleanedText, uploadedImages: [], uploadedFiles: [], rejectedPaths: [] }
  }

  const uploadedImages: UploadedReplyImage[] = []
  const uploadedFiles: UploadedReplyFile[] = []
  const rejectedPaths: string[] = []

  for (const [idx, fileItem] of fileEntries.slice(0, MAX_UPLOADS_PER_REPLY).entries()) {
    const allowedRealPath = await resolveAllowedMediaPath(fileItem.fullPath, allowedDirs)
    if (!allowedRealPath) {
      rejectedPaths.push(fileItem.fullPath)
      logs.warn(
        'feishu',
        `Blocked outbound file path outside allowed session directory: ${path.basename(fileItem.fullPath)}`,
        botId
      )
      continue
    }

    const isImage = IMAGE_EXTENSIONS.has(path.extname(allowedRealPath).toLowerCase())
    const contentBuf = await readVerifiedRegularFile(
      allowedRealPath,
      isImage ? MAX_IMAGE_BYTES : MAX_FILE_BYTES
    )
    if (!contentBuf) {
      rejectedPaths.push(fileItem.fullPath)
      logs.warn(
        'feishu',
        `Blocked or unreadable outbound file: ${fileItem.fileName}`,
        botId
      )
      continue
    }

    if (isImage) {
      if (uploadedImages.some((img) => img.localPath === allowedRealPath)) continue
      try {
        const res = await client.im.v1.image.create({
          data: {
            image_type: 'message',
            image: contentBuf
          }
        })
        const imageKey =
          (res as { image_key?: string; data?: { image_key?: string } } | null)?.image_key ??
          (res as { data?: { image_key?: string } } | null)?.data?.image_key
        if (imageKey) {
          uploadedImages.push({
            imageKey,
            alt: fileItem.fileName,
            localPath: allowedRealPath
          })
        }
      } catch (err) {
        logs.warn(
          'feishu',
          `Failed to upload agent image ${fileItem.fileName}: ${String(err)}`,
          botId
        )
      }
      continue
    }

    try {
      const uuid = params.taskId ? `${params.taskId.slice(0, 36)}_f${idx}` : undefined
      const fileKey = await sendFeishuFileAttachment({
        client,
        chatId: params.chatId,
        replyToMessageId: params.replyToMessageId,
        replyInThread: params.replyInThread,
        fileBuffer: contentBuf,
        fileName: fileItem.fileName,
        uuid
      })
      uploadedFiles.push({
        fileKey,
        fileName: fileItem.fileName,
        localPath: allowedRealPath
      })
    } catch (err) {
      logs.warn(
        'feishu',
        `Failed to upload agent file ${fileItem.fileName}: ${String(err)}`,
        botId
      )
    }
  }

  return {
    cleanedText: cleanedText.replace(/\n{3,}/g, '\n\n').trim(),
    uploadedImages,
    uploadedFiles,
    rejectedPaths
  }
}

/**
 * Uploads a local file via Feishu `im.v1.file.create` and sends it as a `file` message
 * into the target chat or thread.
 */
export async function sendFeishuFileAttachment(params: {
  client: Lark.Client
  chatId: string
  replyToMessageId?: string
  replyInThread?: boolean
  filePath?: string
  fileBuffer?: Buffer
  fileName: string
  uuid?: string
}): Promise<string> {
  const buf =
    params.fileBuffer ??
    (params.filePath ? await readVerifiedRegularFile(params.filePath, MAX_FILE_BYTES) : null)
  if (!buf) {
    throw new Error('Refused to upload unreadable, oversized, or sensitive file')
  }
  const fileRes = await params.client.im.v1.file.create({
    data: {
      file_type: inferFeishuFileType(params.fileName),
      file_name: params.fileName,
      file: buf
    }
  })
  const fileKey =
    (fileRes as { file_key?: string; data?: { file_key?: string } } | null)?.file_key ??
    (fileRes as { data?: { file_key?: string } } | null)?.data?.file_key

  if (!fileKey) {
    throw new Error('Feishu im.v1.file.create returned no file_key')
  }

  const content = JSON.stringify({ file_key: fileKey })
  if (params.replyToMessageId) {
    await params.client.im.v1.message.reply({
      path: { message_id: params.replyToMessageId },
      data: {
        msg_type: 'file',
        content,
        ...(params.replyInThread ? { reply_in_thread: true } : {}),
        ...(params.uuid ? { uuid: params.uuid } : {})
      }
    })
  } else {
    await params.client.im.v1.message.create({
      params: { receive_id_type: 'chat_id' },
      data: {
        receive_id: params.chatId,
        msg_type: 'file',
        content,
        ...(params.uuid ? { uuid: params.uuid } : {})
      }
    })
  }

  return fileKey
}
