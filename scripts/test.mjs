import * as esbuild from 'esbuild'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

// Node's --experimental-strip-types resolves ESM specifiers literally, while
// the source uses extensionless imports for the Orca esbuild bundle. Bundle
// the test entry with esbuild first so both toolchains agree on resolution.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'node_modules', '.cache', 'fab-tests')
const outfile = path.join(outDir, 'bridge.test.mjs')

await mkdir(outDir, { recursive: true })
await esbuild.build({
  entryPoints: [path.join(root, 'test/bridge.test.ts')],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  sourcemap: 'inline',
  logLevel: 'silent',
  external: ['@larksuiteoapi/node-sdk', 'cross-spawn', 'which']
})

const result = spawnSync(process.execPath, ['--test', outfile], {
  cwd: root,
  stdio: 'inherit',
  env: process.env
})
process.exit(result.status ?? 1)
