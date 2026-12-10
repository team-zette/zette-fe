import { isPeriod, type ScheduleEvent } from './scheduleMapper'

export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const

export interface CalendarDay {
  date: Date
  key: string
  inMonth: boolean
}

export interface CalendarSegment {
  event: ScheduleEvent
  colStart: number
  colEnd: number
  lane: number
}

export interface CalendarWeek {
  days: CalendarDay[]
  segments: CalendarSegment[]
}

/** Date → YYYY-MM-DD (로컬 시간 기준) */
export function toKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')

  return `${y}-${m}-${d}`
}

/** 연도와 월(0~11) → YYYY-MM */
export function eventsInMonth(
  year: number,
  month: number,
  events: ScheduleEvent[],
): ScheduleEvent[] {
  const first = toKey(new Date(year, month, 1))
  const last = toKey(new Date(year, month + 1, 0))
  return events
    .filter((event) => overlaps(event, first, last))
    .sort((a, b) => a.start.localeCompare(b.start) || a.id - b.id)
}

function overlaps(event: ScheduleEvent, first: string, last: string): boolean {
  return event.start <= last && (event.end ?? event.start) >= first
}

/** YYYY-MM-DD → 로컬 Date */
export function parseKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/** 월간 캘린더 및 주별 일정 배치 생성 */
export function buildWeeks(year: number, month: number, events: ScheduleEvent[]): CalendarWeek[] {
  const first = new Date(year, month, 1)
  const last = new Date(year, month + 1, 0)

  const gridStart = new Date(year, month, 1 - first.getDay())
  const weekCount = Math.ceil((first.getDay() + last.getDate()) / 7)

  const weeks: CalendarWeek[] = []

  for (let wi = 0; wi < weekCount; wi++) {
    const days: CalendarDay[] = Array.from({ length: 7 }, (_, ci) => {
      const date = new Date(gridStart)
      date.setDate(gridStart.getDate() + wi * 7 + ci)

      return {
        date,
        key: toKey(date),
        inMonth: date.getFullYear() === year && date.getMonth() === month,
      }
    })

    const weekStart = days[0].key
    const weekEnd = days[6].key

    // 해당 주와 겹치는 일정만 선택
    const visibleEvents = events
      .filter((event) => overlaps(event, weekStart, weekEnd))
      .sort((a, b) => {
        // 기간 일정을 마감일보다 먼저 배치
        const priority = Number(isPeriod(b)) - Number(isPeriod(a))

        return priority || a.start.localeCompare(b.start) || a.id - b.id
      })

    const segments: CalendarSegment[] = []

    for (const event of visibleEvents) {
      const eventEnd = event.end ?? event.start

      const start = event.start < weekStart ? weekStart : event.start

      const end = eventEnd > weekEnd ? weekEnd : eventEnd

      const colStart = days.findIndex((day) => day.key === start) + 1

      const colEnd = days.findIndex((day) => day.key === end) + 1

      if (colStart < 1 || colEnd < colStart) continue

      // 다른 일정과 겹치지 않는 행 찾기
      let lane = 0

      while (
        segments.some(
          (segment) =>
            segment.lane === lane && segment.colStart <= colEnd && segment.colEnd >= colStart,
        )
      ) {
        lane++
      }

      segments.push({
        event,
        colStart,
        colEnd,
        lane,
      })
    }

    weeks.push({ days, segments })
  }

  return weeks
}
