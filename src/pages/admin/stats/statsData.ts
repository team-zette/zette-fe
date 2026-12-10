import { toKstDateInput } from '@/lib/format'
import type { StatsPeriod } from '@/types/adminStats'

export const PERIODS = [7, 30, 90] as const

const percentFormatter = new Intl.NumberFormat('ko-KR', {
  style: 'percent',
  maximumFractionDigits: 1,
})

export function formatRate(rate: number) {
  return percentFormatter.format(rate)
}

export function getStatsRange(period: StatsPeriod, now = new Date()) {
  const { date: to } = toKstDateInput(now.toISOString())
  const from = new Date(`${to}T00:00:00Z`)
  from.setUTCDate(from.getUTCDate() - (period - 1))
  return { from: from.toISOString().slice(0, 10), to }
}
