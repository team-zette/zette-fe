import { useEffect } from 'react'
import { Check } from 'lucide-react'

/** 토스트가 떠 있는 시간 */
const TOAST_MS = 3500

export interface StatusToastProps {
  message: string | null
  onClose: () => void
}

/** 화면 아래 가운데에 잠깐 떴다 사라지는 알림 */
export function StatusToast({ message, onClose }: StatusToastProps) {
  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(onClose, TOAST_MS)
    return () => window.clearTimeout(timer)
  }, [message, onClose])

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-8 z-30 flex justify-center px-4"
    >
      {message && (
        <p className="flex items-center gap-2.5 rounded-lg bg-ink px-5 py-3.5 type-body-14 text-on-dark shadow-md">
          <Check aria-hidden className="size-4 shrink-0 text-review" strokeWidth={2.5} />
          {message}
        </p>
      )}
    </div>
  )
}
