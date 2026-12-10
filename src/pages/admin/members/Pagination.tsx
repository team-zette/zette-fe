import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { getPageItems } from './membersData'

const BUTTON =
  'flex h-7 min-w-7 items-center justify-center rounded-sm px-1.5 type-body-13 transition-colors focus-visible:outline-2 focus-visible:outline-brand'

export interface PaginationProps {
  /** 1부터 */
  page: number
  totalPages: number
  onChange: (page: number) => void
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="페이지" className="flex items-center gap-0.5">
      <button
        type="button"
        aria-label="이전 페이지"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className={cn(BUTTON, 'text-ink-2 hover:text-ink disabled:text-ink-disabled')}
      >
        <ChevronLeft aria-hidden className="size-4" />
      </button>
      {getPageItems(page, totalPages).map((item, index) =>
        item === 'gap' ? (
          <span key={`gap-${index}`} aria-hidden className="px-1 type-body-13 text-ink-2">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-current={item === page ? 'page' : undefined}
            onClick={() => onChange(item)}
            className={cn(
              BUTTON,
              item === page ? 'bg-ink text-on-dark' : 'text-ink-2 hover:text-ink',
            )}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label="다음 페이지"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        className={cn(BUTTON, 'text-ink-2 hover:text-ink disabled:text-ink-disabled')}
      >
        <ChevronRight aria-hidden className="size-4" />
      </button>
    </nav>
  )
}
