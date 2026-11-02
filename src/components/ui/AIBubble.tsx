import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/**
 * Figma: AI Bubble — 제때 아바타 + 안내 문구
 * 강조하고 싶은 부분은 <strong> 으로 감싸면 teal 색으로 보여요.
 *   <AIBubble>항목 13개를 찾았어요. <strong>확정한 항목만</strong> 들어가요.</AIBubble>
 */
export interface AIBubbleProps {
  children: ReactNode
  className?: string
}

export function AIBubble({ children, className }: AIBubbleProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-xl rounded-tl-[4px] bg-surface px-4 py-3',
        className,
      )}
    >
      <span
        aria-hidden
        className="grid size-[30px] shrink-0 place-items-center rounded-[10px] bg-brand type-button-sm text-surface"
      >
        제
      </span>
      <p className="type-body-14 text-ink [&_strong]:font-normal [&_strong]:text-brand">
        {children}
      </p>
    </div>
  )
}
