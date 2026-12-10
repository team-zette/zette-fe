import { useEffect, useRef, type ReactNode } from 'react'

export function ScheduleDialog({
  titleId,
  onClose,
  children,
  focusTitle = false,
}: {
  titleId: string
  onClose: () => void
  children: ReactNode
  focusTitle?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    if (focusTitle) {
      element?.ownerDocument.getElementById(titleId)?.focus({ preventScroll: true })
    }
    return () => element?.close()
  }, [focusTitle, titleId])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-[460px] rounded-xl bg-surface p-6 text-ink shadow-lg backdrop:bg-overlay-dim"
    >
      {children}
    </dialog>
  )
}
