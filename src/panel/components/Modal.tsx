import type { ComponentChildren, JSX } from 'preact'
import { useLayoutEffect, useRef } from 'preact/hooks'

interface ModalProps {
  title: string
  onClose: () => void
  children: ComponentChildren
  dismissOnBackdrop?: boolean
  descriptionId?: string
  testId?: string
  style?: JSX.CSSProperties
}

/** Mount only while open. The native top layer keeps the modal above clipped panel content. */
export function Modal({ title, onClose, children, dismissOnBackdrop, descriptionId, testId, style }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      class="fab-modal-layer"
      aria-label={title}
      aria-describedby={descriptionId}
      data-testid={testId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (dismissOnBackdrop && event.target === event.currentTarget) onClose()
      }}
    >
      <div class="fab-modal" style={style}>{children}</div>
    </dialog>
  )
}
