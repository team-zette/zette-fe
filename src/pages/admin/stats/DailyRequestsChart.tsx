import { Card } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDate, formatNumber, formatShortDate } from '@/lib/format'
import type { DailyAnalysisCount } from '@/types/adminStats'

/** x축 날짜는 일주일 간격으로 찍어요. */
const X_LABEL_EVERY = 7

/** 눈금이 4–5개가 되도록 깔끔한 간격(1·2·2.5·5 × 10ⁿ)을 골라요. */
function getNiceScale(max: number) {
  const raw = Math.max(max, 1) / 4
  const pow = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow
  const top = Math.ceil(Math.max(max, 1) / step) * step
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step)
  return { top, ticks }
}

function Legend() {
  return (
    <ul className="flex gap-4 type-caption text-ink-2">
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="size-2.5 rounded-[3px] bg-brand" />
        성공
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden className="size-2.5 rounded-[3px] bg-chart-fail" />
        실패·시간초과
      </li>
    </ul>
  )
}

export interface DailyRequestsChartProps {
  daily: DailyAnalysisCount[]
  className?: string
}

export function DailyRequestsChart({ daily, className }: DailyRequestsChartProps) {
  const max = Math.max(0, ...daily.map((day) => day.successCount + day.failureCount))
  const { top, ticks } = getNiceScale(max)
  const toPercent = (value: number) => (value / top) * 100
  // 90일처럼 막대가 많으면 막대 사이 간격을 줄여요.
  const barGap = daily.length > 45 ? 'gap-px' : 'gap-1.5'

  return (
    <Card className="flex min-w-0 flex-col gap-4 px-5 py-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="type-heading-17 text-ink">일별 분석 요청</h2>
        <Legend />
      </div>

      <div className={cn('flex min-h-0 flex-1 gap-2', className)}>
        {/* y축 눈금 */}
        <div aria-hidden className="relative w-6 shrink-0 type-caption text-ink-2">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2"
              style={{ bottom: `${toPercent(tick)}%` }}
            >
              {tick}
            </span>
          ))}
        </div>

        <div className="relative flex min-w-0 flex-1 flex-col">
          {/* 가로 눈금선 */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {ticks.map((tick) => (
              <span
                key={tick}
                className={cn(
                  'absolute inset-x-0 border-t',
                  tick === 0 ? 'border-line-strong' : 'border-line',
                )}
                style={{ bottom: `${toPercent(tick)}%` }}
              />
            ))}
          </div>

          {/* 막대 — 칸 전체가 마우스 대상이라 얇은 막대도 쉽게 짚을 수 있어요. */}
          <div aria-hidden className={cn('relative flex h-full items-end', barGap)}>
            {daily.map((day) => {
              const total = day.successCount + day.failureCount
              return (
                <div
                  key={day.date}
                  className="group relative flex h-full min-w-0 flex-1 flex-col justify-end"
                >
                  <div
                    // 7일처럼 막대가 적어도 너무 두꺼워지지 않게 폭을 제한해요.
                    className="mx-auto flex w-full max-w-10 flex-col gap-0.5 transition-opacity group-hover:opacity-80"
                    style={{ height: `${toPercent(total)}%` }}
                  >
                    {day.failureCount > 0 && (
                      <span
                        className="w-full rounded-t-[4px] bg-chart-fail"
                        style={{ flexGrow: day.failureCount }}
                      />
                    )}
                    {day.successCount > 0 && (
                      <span
                        className={cn(
                          'w-full bg-brand',
                          day.failureCount === 0 && 'rounded-t-[4px]',
                        )}
                        style={{ flexGrow: day.successCount }}
                      />
                    )}
                  </div>

                  <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md bg-ink px-3 py-2 type-caption whitespace-nowrap text-on-dark shadow-sm group-hover:block">
                    <p>{formatDate(day.date)}</p>
                    <p>
                      성공 {formatNumber(day.successCount)} · 실패 {formatNumber(day.failureCount)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* x축 날짜 */}
      <div aria-hidden className="relative ml-8 h-4 type-caption text-ink-2">
        {daily.map((day, index) =>
          index % X_LABEL_EVERY === 0 ? (
            <span
              key={day.date}
              className="absolute -translate-x-1/2"
              style={{ left: `${((index + 0.5) / daily.length) * 100}%` }}
            >
              {formatShortDate(day.date)}
            </span>
          ) : null,
        )}
      </div>

      {/* 스크린리더용 표 */}
      <table className="sr-only">
        <caption>일별 분석 요청</caption>
        <thead>
          <tr>
            <th scope="col">날짜</th>
            <th scope="col">성공</th>
            <th scope="col">실패·시간초과</th>
          </tr>
        </thead>
        <tbody>
          {daily.map((day) => (
            <tr key={day.date}>
              <th scope="row">{formatDate(day.date)}</th>
              <td>{day.successCount}</td>
              <td>{day.failureCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}
