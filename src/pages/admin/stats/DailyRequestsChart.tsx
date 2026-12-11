import { cn } from '@/lib/cn'
import { formatDate, formatNumber, formatShortDate } from '@/lib/format'
import type { AdminStatisticsResponse } from '@/types/adminStats'

type DailyCount = AdminStatisticsResponse['analysis']['daily'][number]

/** x축 날짜는 일주일 간격으로 찍어요. */
const X_LABEL_EVERY = 7

/** 눈금이 4–5개가 되도록 깔끔한 간격(1·2·2.5·5 × 10ⁿ)을 골라요. 건수라서 간격은 1 이상이에요. */
function getNiceScale(max: number) {
  const raw = Math.max(max, 4) / 4
  const pow = 10 ** Math.floor(Math.log10(raw))
  const nice = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow
  const step = Math.max(1, nice)
  const top = Math.ceil(Math.max(max, 4) / step) * step
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step)
  return { top, ticks }
}

/** 일별 분석 요청 수를 세로 막대그래프로 보여 줘요. */
export function DailyRequestsChart({ daily }: { daily: DailyCount[] }) {
  const max = Math.max(0, ...daily.map((day) => day.requestCount))
  const { top, ticks } = getNiceScale(max)
  const toPercent = (value: number) => (value / top) * 100
  // 90일처럼 막대가 많으면 막대 사이 간격을 줄여요.
  const barGap = daily.length > 45 ? 'gap-px' : 'gap-1.5'

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-52 gap-2">
        {/* y축 눈금 */}
        <div aria-hidden className="relative w-8 shrink-0 type-caption text-ink-2">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2 tabular-nums"
              style={{ bottom: `${toPercent(tick)}%` }}
            >
              {formatNumber(tick)}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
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
            {daily.map((day) => (
              <div
                key={day.date}
                className="group relative flex h-full min-w-0 flex-1 flex-col justify-end"
              >
                {day.requestCount > 0 && (
                  <div
                    // 7일처럼 막대가 적어도 너무 두꺼워지지 않게 폭을 제한해요.
                    className="mx-auto w-full max-w-10 rounded-t-[4px] bg-brand transition-opacity group-hover:opacity-80"
                    style={{ height: `${toPercent(day.requestCount)}%` }}
                  />
                )}
                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md bg-ink px-3 py-2 type-caption whitespace-nowrap text-on-dark shadow-sm group-hover:block">
                  <p>{formatDate(day.date)}</p>
                  <p>요청 {formatNumber(day.requestCount)}건</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* x축 날짜 — y축 눈금 폭(w-8)과 간격(gap-2)만큼 띄워요. */}
      <div aria-hidden className="relative ml-10 h-4 type-caption text-ink-2">
        {daily.map((day, index) =>
          index % X_LABEL_EVERY === 0 ? (
            <span
              key={day.date}
              className="absolute -translate-x-1/2 whitespace-nowrap"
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
            <th scope="col">요청</th>
          </tr>
        </thead>
        <tbody>
          {daily.map((day) => (
            <tr key={day.date}>
              <th scope="row">{formatDate(day.date)}</th>
              <td>{formatNumber(day.requestCount)}건</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
