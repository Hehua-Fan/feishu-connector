import * as esbuild from 'esbuild'
import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')

const watch = process.argv.includes('--watch')

const frameHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Feishu Connector</title>
    <link rel="stylesheet" href="./panel.css" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./panel.js"></script>
  </body>
</html>
`

/** @type {import('esbuild').BuildOptions} */
const workerConfig = {
  entryPoints: [path.join(rootDir, 'src/worker/index.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node22',
  outfile: path.join(distDir, 'worker.mjs'),
  sourcemap: false,
  minify: false,
  keepNames: true,
  banner: {
    js: `import { createRequire as __fabCreateRequire } from 'node:module';
import { fileURLToPath as __fabFileURLToPath } from 'node:url';
import __fabPath from 'node:path';
const require = __fabCreateRequire(import.meta.url);
const __filename = __fabFileURLToPath(import.meta.url);
const __dirname = __fabPath.dirname(__filename);`
  }
}

/** @type {import('esbuild').BuildOptions} */
const panelConfig = {
  entryPoints: [path.join(rootDir, 'src/panel/index.tsx')],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  outfile: path.join(distDir, 'panel.js'),
  jsx: 'automatic',
  jsxImportSource: 'preact',
  sourcemap: false,
  minify: false,
  keepNames: true
}

async function build() {
  await mkdir(distDir, { recursive: true })
  await Promise.all([
    writeFile(path.join(distDir, 'panel.html'), frameHtml, 'utf8'),
    writeFile(path.join(distDir, 'editor.html'), frameHtml, 'utf8'),
    copyFile(path.join(rootDir, 'assets/icon-hehua.png'), path.join(distDir, 'icon.png'))
  ])

  if (watch) {
    const [wCtx, pCtx] = await Promise.all([
      esbuild.context(workerConfig),
      esbuild.context(panelConfig)
    ])
    await Promise.all([wCtx.watch(), pCtx.watch()])
    console.log('[build] watching worker and panel...')
    return
  }

  await Promise.all([esbuild.build(workerConfig), esbuild.build(panelConfig)])
  console.log('[build] built dist/worker.mjs, dist/panel.js, dist/panel.css, dist/panel.html, dist/editor.html')
}

build().catch((err) => {
  console.error('[build] failed:', err)
  process.exit(1)
})
