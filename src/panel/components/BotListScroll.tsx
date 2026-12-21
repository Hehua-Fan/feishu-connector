import type { ComponentChildren } from 'preact'
import { useLayoutEffect, useRef, useState } from 'preact/hooks'

interface BotListScrollProps {
  children: ComponentChildren
  label: string
}

export function BotListScroll({ children, label }: BotListScrollProps) {
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [canGoBack, setCanGoBack] = useState(false)
  const [canGoForward, setCanGoForward] = useState(false)

  const updateEdges = () => {
    const el = viewport.current
    if (!el) return
    setCanGoBack(el.scrollLeft > 2)
    setCanGoForward(el.scrollWidth - el.clientWidth - el.scrollLeft > 2)
  }

  useLayoutEffect(() => {
    updateEdges()
    if (!viewport.current || !track.current || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(updateEdges)
    observer.observe(viewport.current)
    observer.observe(track.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div class="fab-bot-list-frame">
      <div
        class="fab-bot-list"
        role="region"
        aria-label={label}
        tabIndex={canGoBack || canGoForward ? 0 : undefined}
        ref={viewport}
        onScroll={updateEdges}
        onWheel={(e) => {
          const el = e.currentTarget
          if (el.scrollWidth <= el.clientWidth || e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return
          if (e.deltaY < 0 ? !canGoBack : !canGoForward) return
          e.preventDefault()
          const units = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientWidth : 1
          el.scrollLeft += e.deltaY * units
        }}
      >
        <div class="fab-bot-list-track" ref={track}>{children}</div>
      </div>
      {canGoBack && <span class="fab-bot-list-fade is-left" aria-hidden="true" />}
      {canGoForward && <span class="fab-bot-list-fade is-right" aria-hidden="true" />}
    </div>
  )
}
