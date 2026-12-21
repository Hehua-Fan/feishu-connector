import { cp, mkdir, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const packDir = path.join(rootDir, 'pack')

const INCLUDE = [
  'orca-plugin.json',
  'LICENSE',
  'README.md',
  'CHANGELOG.md',
  'THIRD-PARTY-NOTICES.txt',
  'assets',
  'dist',
  'docs'
]

async function exists(target) {
  try {
    await stat(target)
    return true
  } catch {
    return false
  }
}

async function pack() {
  await rm(packDir, { recursive: true, force: true })
  await mkdir(packDir, { recursive: true })
  for (const name of INCLUDE) {
    const from = path.join(rootDir, name)
    if (!(await exists(from))) continue
    await cp(from, path.join(packDir, name), { recursive: true, dereference: false })
  }
  console.log(`[pack] wrote installable plugin folder at ${packDir}`)
}

pack().catch((err) => {
  console.error('[pack] failed:', err)
  process.exit(1)
})
