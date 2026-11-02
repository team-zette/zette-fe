import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/** Figma: Filter Chip — 선택 / 기본 */
export type FilterChipProps = ComponentProps<'button'> & {
  selected?: boolean
}

export function FilterChip({ selected = false, className, children, ...rest }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'rounded-full px-3 py-[5px] type-body-13 transition-colors',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand',
        selected ? 'bg-ink text-surface' : 'bg-surface text-ink-2 hover:text-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
