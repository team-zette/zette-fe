import type { ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Figma: Badge — 확정 / 검토 필요 / 재확정 필요 / 제외 / 실패 */
export type BadgeTone = 'confirmed' | 'review' | 'reconfirm' | 'excluded' | 'failed'

const toneClass: Record<BadgeTone, string> = {
  confirmed: 'bg-brand-soft text-brand-dark',
  review: 'bg-review-soft text-review-ink',
  reconfirm: 'bg-reconfirm-soft text-reconfirm-ink',
  excluded: 'bg-excluded text-ink-2',
  failed: 'bg-error-soft text-error',
}

const defaultLabel: Record<BadgeTone, string> = {
  confirmed: '확정',
  review: '검토 필요',
  reconfirm: '재확정 필요',
  excluded: '제외',
  failed: '실패',
}

export interface BadgeProps {
  tone: BadgeTone
  /** 비우면 기본 이름(확정, 검토 필요 …)을 써요 */
  children?: ReactNode
  className?: string
}

export function Badge({ tone, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 whitespace-nowrap type-caption',
        toneClass[tone],
        className,
      )}
    >
      {tone === 'review' && <TriangleAlert aria-hidden className="size-3" strokeWidth={2.5} />}
      {children ?? defaultLabel[tone]}
    </span>
  )
}
