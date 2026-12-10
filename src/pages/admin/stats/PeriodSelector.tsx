import { CalendarDays } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatDateRange } from '@/lib/format'
import type { StatsPeriod } from '@/types/adminStats'
import { PERIODS } from './statsData'

export interface PeriodSelectorProps {
  period: StatsPeriod
  onChange: (period: StatsPeriod) => void
  from: string
  to: string
}

/** 7일 · 30일 · 90일 + 조회 기간 표시 */
export function PeriodSelector({ period, onChange, from, to }: PeriodSelectorProps) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <div
        role="radiogroup"
        aria-label="조회 기간"
        className="flex gap-1 rounded-lg border border-line bg-surface p-1"
      >
        {PERIODS.map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={period === value}
            onClick={() => onChange(value)}
            className={cn(
              'rounded-md px-3.5 py-1.5 type-body-14 transition-colors focus-visible:outline-2 focus-visible:outline-brand',
              period === value ? 'bg-ink text-on-dark' : 'text-ink-2 hover:text-ink',
            )}
          >
            {value}일
          </button>
        ))}
      </div>
      <p className="flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 type-body-14 text-ink">
        <CalendarDays aria-hidden className="size-4 text-ink-2" />
        {formatDateRange(from, to)}
      </p>
    </div>
  )
}
