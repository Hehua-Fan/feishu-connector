import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const PRIORITY_RULE_FILES = ['AGENTS.md', 'CLAUDE.md', 'README.md', 'rules.md', '.feishu-rules.md']

/**
 * Expands a leading `~` or `~/` (or `~\\` on Windows) to the current user's home directory.
 */
export function expandTildePath(rawPath: string): string {
  const trimmed = rawPath.trim()
  if (trimmed === '~') return os.homedir()
  if (trimmed.startsWith('~/') || trimmed.startsWith('~\\')) {
    return path.join(os.homedir(), trimmed.slice(2))
  }
  return trimmed
}

/**
 * Resolves a bot `contextDir` cleanly:
 * - `~/...` expands via os.homedir()
 * - relative paths resolve against baseDir (usually the bound workspace path)
 * - absolute paths are normalized as-is
 */
export function resolveContextDir(rawDir: string, baseDir = process.cwd()): string {
  const expanded = expandTildePath(rawDir)
  if (!expanded) return ''
  return path.isAbsolute(expanded) ? path.normalize(expanded) : path.resolve(baseDir, expanded)
}

/**
 * Lists top-level Markdown rule files inside a resolved context directory,
 * ordered with priority entry files first. Unreadable/missing directories
 * simply yield an empty list; the prompt keeps its filename fallback.
 */
export function listContextRuleFiles(resolvedDir: string): string[] {
  if (!resolvedDir) return []
  try {
    const stat = fs.statSync(resolvedDir)
    if (!stat.isDirectory()) return []
    const mdFiles = fs
      .readdirSync(resolvedDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.md'))
      .map((entry) => entry.name)

    return mdFiles.sort((a, b) => {
      const ia = PRIORITY_RULE_FILES.indexOf(a)
      const ib = PRIORITY_RULE_FILES.indexOf(b)
      if (ia !== -1 && ib !== -1) return ia - ib
      if (ia !== -1) return -1
      if (ib !== -1) return 1
      return a.localeCompare(b)
    })
  } catch {
    return []
  }
}
