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

/**
 * 소요 시간을 정수 초로 반올림해요. 60초 이상이면 분:초로 써요.
 *   formatDurationParts(2128)   → { value: '2', unit: '초' }
 *   formatDurationParts(138000) → { value: '2:18' }
 */
export function formatDurationParts(ms: number | null | undefined): {
  value: string
  unit?: string
} {
  if (ms == null) return { value: '—' }
  const seconds = Math.round(ms / 1000)
  if (seconds < 60) return { value: String(seconds), unit: '초' }
  const minutes = Math.floor(seconds / 60)
  return { value: `${minutes}:${String(seconds % 60).padStart(2, '0')}` }
}

/** 표처럼 한 줄 글자로 쓸 때: '2초' · '2:18' · '—' */
export function formatDuration(ms: number | null | undefined) {
  const { value, unit = '' } = formatDurationParts(ms)
  return value + unit
}

export function getStatsRange(period: StatsPeriod, now = new Date()) {
  const { date: to } = toKstDateInput(now.toISOString())
  const from = new Date(`${to}T00:00:00Z`)
  from.setUTCDate(from.getUTCDate() - (period - 1))
  return { from: from.toISOString().slice(0, 10), to }
}
