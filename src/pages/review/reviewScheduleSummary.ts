import { formatDate, formatDateTime } from '@/lib/format'
import { getCurrentNormalized, type DateFieldKind } from './dateValue'
import type { ReviewItem } from './reviewItems'

function validIso(value: unknown) {
  if (typeof value !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(value)) return
  const date = value.slice(0, 10)
  const day = new Date(date)
  if (!Number.isFinite(+day) || day.toISOString().slice(0, 10) !== date || !Number.isFinite(Date.parse(value))) return
  return value
}

function scheduleValue(item: ReviewItem, kind: DateFieldKind) {
  if (item.itemStatus !== 'PRESENT' && !item.editedValue) return
  const value = getCurrentNormalized(item)
  if (!value || (Array.isArray(value.conflictValues) && value.conflictValues.length)) return
  const start = validIso(value.startIso)
  const end = validIso(value.endIso)
  if (kind === 'period') {
    if (value.dateType !== 'date_range' || !start || !end || Date.parse(start) > Date.parse(end)) return
    const label = (iso: string) => iso.includes('T') ? formatDateTime(iso) : formatDate(iso)
    const zone = start.includes('T') || end.includes('T') ? ' (한국시간)' : ''
    return { label: `${label(start)} – ${label(end)}${zone}`, key: '' }
  }
  if (!start || !end || Date.parse(start) !== Date.parse(end)) return
  const timed = value.dateType === 'exact_datetime' && start.includes('T') && end.includes('T')
  const dated = value.dateType === 'exact_date' && !start.includes('T') && !end.includes('T')
  if ((!timed && !dated) || (timed && value.timezone !== 'Asia/Seoul')) return
  return {
    label: timed ? `${formatDateTime(start)}까지 (한국시간)` : `${formatDate(start)}까지`,
    key: JSON.stringify([value.dateType, Date.parse(start), value.timezone ?? null]),
  }
}

export function summarizedSchedule(items: ReviewItem[], kind: DateFieldKind) {
  const values = items.map((item) => scheduleValue(item, kind))
  if (kind === 'deadline' && values[0] && values.every((value) => value?.key === values[0]?.key)) {
    return { label: values[0].label, sharedValue: items.length > 1, pending: 0 }
  }
  const complete = values.filter((value) => value !== undefined)
  if (kind === 'period' && complete.length === 1 && items.every((item, index) => values[index] ||
    (!item.editedValue && (getCurrentNormalized(item)?.dateType === 'ambiguous' ||
      item.itemStatus === 'INSUFFICIENT_EVIDENCE')))) {
    return { label: complete[0].label, sharedValue: false, pending: items.length - 1 }
  }
}
