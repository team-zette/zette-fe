import { useMemo } from 'react'
import { cn } from '@/lib/cn'
import { buildWeeks, WEEKDAYS } from './scheduleLayout'
import { calendarEventTitle, isPeriod, scheduleTypeLabel, type ScheduleEvent } from './scheduleMapper'

/** 마감 칩 색: 등록 매핑 / 미등록·미확인 / 마지막 반영 실패 */
function chipClass(e: ScheduleEvent, showSync: boolean) {
  if (showSync && e.googleCalendar?.status === 'FAILED') return 'bg-error-soft text-error'
  if (showSync && !e.googleCalendar?.registered) {
    return 'h-[26px] border border-review bg-surface text-ink'
  }
  return e.emphasis ? 'bg-ink text-white' : 'bg-brand text-white'
}

interface Props {
  year: number
  month: number // 0~11
  events: ScheduleEvent[]
  todayKey: string
  /** Google Calendar 동기화 상태로 칩 색을 나눌지 */
  showSync: boolean
}

export function ScheduleCalendar({ year, month, events, todayKey, showSync }: Props) {
  const weeks = useMemo(() => buildWeeks(year, month, events), [year, month, events])

  return (
    <div
      role="grid"
      aria-label={`${year}년 ${month + 1}월`}
      tabIndex={0}
      className="min-h-0 min-w-0 overflow-x-hidden overflow-y-auto overscroll-y-contain rounded-xl bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
    >
      {/* weekdays: h35, border-bottom 1px line-strong */}
      <div
        role="row"
        className="sticky top-0 z-10 grid h-[35px] grid-cols-7 border-b border-line-strong bg-surface"
      >
        {WEEKDAYS.map((w, i) => (
          <span
            key={w}
            role="columnheader"
            className={cn(
              'flex min-w-0 items-center pl-2 type-caption',
              i === 0 ? 'text-error' : 'text-ink-2',
            )}
          >
            {w}
          </span>
        ))}
      </div>

      {weeks.map((week, wi) => (
        <div
          key={wi}
          role="row"
          className="grid min-h-24 min-w-0 border-b border-line-strong last:border-b-0 sm:min-h-30"
        >
          <div role="presentation" className="col-start-1 row-start-1 grid min-w-0 grid-cols-7">
            {week.days.map((d, ci) => {
              const isToday = d.key === todayKey
              return (
                <div
                  key={d.key}
                  role="gridcell"
                  className="flex min-w-0 flex-col items-start border-r border-line-strong pt-2 pl-1 last:border-r-0 sm:pl-2"
                >
                  <span
                    className={cn(
                      'type-body-13',
                      isToday
                        ? 'inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink text-white sm:h-6 sm:min-w-6 sm:px-2'
                        : ci === 0
                          ? d.inMonth
                            ? 'text-error'
                            : 'text-error-soft'
                          : d.inMonth
                            ? 'text-ink'
                            : 'text-ink-3',
                    )}
                  >
                    {d.date.getDate()}
                  </span>
                </div>
              )
            })}
          </div>

          {/* 일정 레이어: 첫 줄 top 30px, 줄 간격 6px (기간 바 20px → 칩 시작 56px) */}
          <div className="pointer-events-none col-start-1 row-start-1 grid min-w-0 grid-cols-7 content-start gap-y-1.5 pt-7.5 pb-1.5">
            {week.segments.map((s) => {
              const e = s.event
              const period = isPeriod(e)
              const label = calendarEventTitle(e)
              return (
                <div
                  key={`${e.id}-${wi}`}
                  title={label}
                  style={{ gridColumn: `${s.colStart} / ${s.colEnd + 1}`, gridRow: s.lane + 1 }}
                  className={cn(
                    'pointer-events-auto flex min-w-0 items-center rounded-sm type-caption',
                    period
                      ? 'mx-0.5 h-5 bg-brand/15 px-0.5 text-brand sm:mx-1 sm:px-1.5'
                      : cn(
                          'mx-0.5 h-6 justify-center px-0.5 py-[3px] sm:mr-1.5 sm:ml-2 sm:px-1.5',
                          chipClass(e, showSync),
                        ),
                  )}
                >
                  {e.sourceTitle ? (
                    <>
                      <span className="mr-1 shrink-0 font-medium">{scheduleTypeLabel(e)}</span>
                      <span className="min-w-0 truncate">{e.sourceTitle}</span>
                    </>
                  ) : (
                    <span className="min-w-0 truncate">{label}</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
