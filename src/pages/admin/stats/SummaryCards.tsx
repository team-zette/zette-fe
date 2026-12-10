import { Fragment, type ReactNode } from 'react'
import { Card } from '@/components/ui'
import { formatNumber } from '@/lib/format'
import type { AdminStatsSummary } from '@/types/adminStats'
import { formatRate, getSuccessRate, splitSeconds } from './statsData'

interface Metric {
  value: string
  unit?: string
}

function MetricValue({ metrics }: { metrics: Metric[] }) {
  return (
    <p className="mt-1 type-heading-26 text-ink">
      {metrics.map((metric, index) => (
        <Fragment key={index}>
          {index > 0 && <span className="mx-1.5">·</span>}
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

export interface SummaryCardsProps {
  summary: AdminStatsSummary
  /** 하루 평균을 내기 위한 기간(일) */
  days: number
}

export function SummaryCards({ summary, days }: SummaryCardsProps) {
  const failureTotal = summary.failedCount + summary.timedOutCount
  const successRate = getSuccessRate(summary.successCount, summary.requestCount)
  const dailyAverage = days > 0 ? summary.requestCount / days : 0

  return (
    <section aria-label="요약" className="grid grid-cols-3 gap-3 xl:grid-cols-6">
      <SummaryCard
        label="이용자"
        metrics={[{ value: formatNumber(summary.activeUserCount), unit: '명' }]}
        caption="기간 중 로그인"
      />
      <SummaryCard
        label="분석 요청"
        metrics={[{ value: formatNumber(summary.requestCount), unit: '건' }]}
        caption={`하루 평균 ${dailyAverage.toFixed(1)}건`}
      />
      <SummaryCard
        label="분석 성공"
        metrics={[{ value: formatNumber(summary.successCount), unit: '건' }]}
      />
      <SummaryCard
        label="실패 · 시간초과"
        metrics={[
          { value: formatNumber(summary.failedCount) },
          { value: formatNumber(summary.timedOutCount), unit: '건' },
        ]}
        caption={`합계 ${formatNumber(failureTotal)}건`}
      />
      <SummaryCard
        label="성공률"
        metrics={[{ value: formatRate(successRate), unit: '%' }]}
        caption={`${formatNumber(summary.successCount)} / ${formatNumber(summary.requestCount)}`}
      />
      <SummaryCard
        label="처리시간 p50 · p95"
        metrics={[splitSeconds(summary.p50Seconds), splitSeconds(summary.p95Seconds)]}
        caption="요청~결과 준비"
      />
    </section>
  )
}
