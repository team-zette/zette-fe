import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import type { StatsPeriod } from '@/types/adminStats'
import { DailyRequestsChart } from './DailyRequestsChart'
import { FailureReasonsCard } from './FailureReasonsCard'
import { FileTypeTable } from './FileTypeTable'
import { PeriodSelector } from './PeriodSelector'
import { SummaryCards } from './SummaryCards'
import { getMockStats } from './statsData'

/** 기능 5.2 · Figma 「관리자 대시보드」 */
export function StatsPage() {
  const [period, setPeriod] = useState<StatsPeriod>(30)
  // TODO: 관리자 통계 API 연결
  const stats = useMemo(() => getMockStats(period), [period])

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto px-7 py-6">
      <PageHeader
        crumb="관리자 > 대시보드"
        title="이용·분석 통계"
        right={
          <PeriodSelector period={period} onChange={setPeriod} from={stats.from} to={stats.to} />
        }
      />

      <SummaryCards summary={stats.summary} days={period} />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <DailyRequestsChart daily={stats.daily} className="h-56" />
        <FailureReasonsCard
          reasons={stats.failureReasons}
          topTimeoutFileType={stats.topTimeoutFileType}
        />
      </div>

      <FileTypeTable fileTypes={stats.fileTypes} />
    </div>
  )
}
