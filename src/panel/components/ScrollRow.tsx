import type { ComponentChildren } from 'preact'
import { useCallback, useEffect, useRef, useState } from 'preact/hooks'

interface ScrollRowProps {
  children: ComponentChildren
  className?: string
  align?: 'start' | 'end'
}

export function ScrollRow({ children, className = '', align = 'start' }: ScrollRowProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [fadeLeft, setFadeLeft] = useState(false)
  const [fadeRight, setFadeRight] = useState(false)

  const syncFade = useCallback(() => {
    const el = ref.current
    if (!el) return
    const maxScroll = el.scrollWidth - el.clientWidth
    setFadeLeft(el.scrollLeft > 2)
    setFadeRight(maxScroll - el.scrollLeft > 2)
  }, [])

  useEffect(() => {
    syncFade()
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => syncFade())
    ro.observe(el)
    return () => ro.disconnect()
  }, [syncFade, children])

  const handleWheel = (e: WheelEvent) => {
    const el = ref.current
    if (!el) return
    if (el.scrollWidth <= el.clientWidth) return
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault()
      el.scrollLeft += e.deltaY
      syncFade()
    }
  }

  const maskClass =
    fadeLeft && fadeRight
      ? 'is-fade-both'
      : fadeLeft
        ? 'is-fade-left'
        : fadeRight
          ? 'is-fade-right'
          : ''

  return (
    <div
      ref={ref}
      class={`fab-scroll-strip ${align === 'end' ? 'is-align-end' : ''} ${maskClass} ${className}`.trim()}
      onScroll={syncFade}
      onWheel={handleWheel}
    >
      {children}
    </div>
  )
}
