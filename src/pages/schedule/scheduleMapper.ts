import type { GoogleCalendarScheduleStatus, ScheduleResponse, ScheduleType } from '@/types/schedule'

export interface ScheduleEvent {
  id: number
  title: string
  sourceTitle?: string
  type: ScheduleType
  start: string // YYYY-MM-DD
  end?: string
  startTime?: string
  endTime?: string
  periodStart?: string
  periodEnd?: string
  note?: string
  emphasis: boolean
  googleCalendar: GoogleCalendarScheduleStatus | null
}

export function getScheduleRegistration(schedule: ScheduleResponse) {
  return typeof schedule.googleCalendar?.registered === 'boolean' ? schedule.googleCalendar : null
}

/** "2026-10-16" 또는 "2026-10-16T18:00:00" → "2026-10-16" */
const datePart = (v: string) => v.slice(0, 10)
export const timePart = (v: string) => /^\d{4}-\d{2}-\d{2}T(\d{2}:\d{2})/.exec(v)?.[1]

/**
 * 서버 일정 1건 → 화면용 이벤트
 * 기간 일정에 한쪽 날짜만 있으면 해당 날짜에 배치해요.
 */
export function mapSchedule(r: ScheduleResponse, sourceTitle?: string): ScheduleEvent | null {
  const base = {
    id: r.scheduleId,
    title: r.name,
    sourceTitle,
    type: r.type,
    emphasis: false,
    googleCalendar: getScheduleRegistration(r),
  }

  if (r.type === 'PERIOD') {
    const first = r.startDate ?? r.endDate
    if (!first) return null
    return {
      ...base,
      start: datePart(first),
      end: r.endDate ? datePart(r.endDate) : undefined,
      periodStart: r.startDate ? datePart(r.startDate) : undefined,
      periodEnd: r.endDate ? datePart(r.endDate) : undefined,
      startTime: r.startDate ? timePart(r.startDate) : undefined,
      endTime: r.endDate ? timePart(r.endDate) : undefined,
    }
  }

  const single = r.deadline ?? r.endDate ?? r.startDate
  if (!single) return null
  return { ...base, start: datePart(single), endTime: timePart(single) }
}

export const isPeriod = (e: ScheduleEvent) => e.type === 'PERIOD'

export const scheduleTypeLabel = (event: ScheduleEvent) => (isPeriod(event) ? '기간' : '마감')

export const calendarEventTitle = (event: ScheduleEvent) =>
  event.sourceTitle ? `${scheduleTypeLabel(event)} · ${event.sourceTitle}` : event.title

export const shortDate = (key: string) => {
  const [, m, d] = key.split('-').map(Number)
  return `${m}.${d}`
}

/** 우측 리스트 보조 문구: "10.5 09:00 – 10.16 18:00" / "18:00까지" / "마감일" */
export function scheduleSubtitle(e: ScheduleEvent): string {
  if (isPeriod(e)) {
    const start = e.periodStart && [shortDate(e.periodStart), e.startTime].filter(Boolean).join(' ')
    const end = e.periodEnd && [shortDate(e.periodEnd), e.endTime].filter(Boolean).join(' ')
    if (!start) return `종료 ${end}`
    if (!end) return `시작 ${start}`
    return `${start} – ${end}`
  }
  const parts: string[] = []
  if (e.endTime) parts.push(e.note ? e.endTime : `${e.endTime}까지`)
  if (e.note) parts.push(e.note)
  return parts.length ? parts.join(' · ') : '마감일'
}
