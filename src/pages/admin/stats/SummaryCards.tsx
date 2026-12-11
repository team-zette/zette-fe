import { Fragment, type ReactNode } from 'react'
import { Card } from '@/components/ui'
import { daysUntil, formatNumber } from '@/lib/format'
import type { AdminStatisticsResponse } from '@/types/adminStats'
import { formatDurationParts, formatRate } from './statsData'

interface Metric {
  value: string
  unit?: string
  /** 숫자 앞에 붙는 작은 설명 — 예: '보통', '느릴 때' */
  prefix?: string
}

function MetricValue({ metrics }: { metrics: Metric[] }) {
  return (
    <p className="mt-1 type-heading-26 text-ink">
      {metrics.map((metric, index) => (
        <Fragment key={index}>
          {index > 0 && <span className="mx-1.5">·</span>}
          {metric.prefix && <span className="mr-1 type-body-14 text-ink-2">{metric.prefix}</span>}
          {metric.value}
          {metric.unit && <span className="ml-0.5 type-body-14 text-ink-2">{metric.unit}</span>}
        </Fragment>
      ))}
    </p>
  )
}

function SummaryCard({
  label,
  metrics,
  caption,
}: {
  label: string
  metrics: Metric[]
  caption?: ReactNode
}) {
  return (
    <Card className="flex min-w-0 flex-col px-5 py-4">
      <p className="type-body-13 text-ink-2">{label}</p>
      <MetricValue metrics={metrics} />
      {caption && <p className="mt-1 type-caption text-ink-2">{caption}</p>}
    </Card>
  )
}

export function SummaryCards({ stats }: { stats: AdminStatisticsResponse }) {
  const { analysis, usage, from, to } = stats
  const inclusiveDays = daysUntil(to, from) + 1
  const dailyAverage = (analysis.requestCount / inclusiveDays).toFixed(1)

  return (
    <section aria-label="요약" className="grid grid-cols-3 gap-3 xl:grid-cols-6">
      <SummaryCard
        label="이용자"
        metrics={[{ value: formatNumber(usage.activeUserCount), unit: '명' }]}
        caption="기간 중 활동한 고유 이용자"
      />
      <SummaryCard
        label="분석 요청"
        metrics={[{ value: formatNumber(analysis.requestCount), unit: '건' }]}
        caption={`하루 평균 ${dailyAverage}건 · 처리 중 ${formatNumber(analysis.processingCount)}건 포함`}
      />
      <SummaryCard
        label="분석 성공"
        metrics={[{ value: formatNumber(analysis.succeededCount), unit: '건' }]}
      />
      <SummaryCard
        label="실패 · 시간초과"
        metrics={[
          { value: formatNumber(analysis.failedCount), unit: '건' },
          { value: formatNumber(analysis.timedOutCount), unit: '건' },
        ]}
      />
      <SummaryCard
        label="성공률"
        metrics={[
          { value: analysis.successRate === null ? '—' : formatRate(analysis.successRate) },
        ]}
        caption={`성공 ${formatNumber(analysis.succeededCount)} / 종료 ${formatNumber(analysis.successRateDenominator)}건`}
      />
      <SummaryCard
        // p50(가운데 값)은 '보통', p95(100건 중 95건이 이 안에 끝남)는 '느릴 때'로 보여 줘요.
        label="분석 소요 시간"
        metrics={[
          { prefix: '보통', ...formatDurationParts(analysis.durationMs.p50) },
          { prefix: '느릴 때', ...formatDurationParts(analysis.durationMs.p95) },
        ]}
        caption="성공한 분석 기준, 접수부터 완료까지"
      />
    </section>
  )
}
