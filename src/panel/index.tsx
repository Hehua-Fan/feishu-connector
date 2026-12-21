import { render } from 'preact'
import './styles.css'
import { App } from './App'

function renderFatal(reason: unknown): void {
  const root = document.getElementById('root')
  if (!root) return
  const pre = document.createElement('pre')
  pre.style.cssText =
    'box-sizing:border-box;margin:0;padding:16px;width:100%;height:100%;overflow:auto;' +
    'font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap;' +
    'color:#b42318;background:var(--orca-background,#fff)'
  pre.textContent = `Feishu Connector panel failed to render\n\n${String(reason)}`
  root.replaceChildren(pre)
}

if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    // Ignore failed image/script resource loads; only surface real script errors.
    if (event.target && event.target !== window) return
    renderFatal(event.error ?? event.message)
  })

  try {
    if (window.orca) {
      window.orca.on('theme', ({ colorScheme }) => {
        document.documentElement.dataset.theme = colorScheme
      })
      // When opened as a Main Tab via customEditors, acknowledge the document session cleanly
      if (window.orca.document) {
        void window.orca.document.get().catch(() => undefined)
      }
    }
  } catch {
    // A missing/limited host bridge must not stop the panel from rendering.
  }
}

const root = document.getElementById('root')
if (root) {
  try {
    render(<App />, root)
  } catch (err) {
    renderFatal(err)
  }
}
