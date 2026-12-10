import { useCallback, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card } from '@/components/ui'
import { getAdminStatistics } from '@/lib/adminApi'
import type { StatsPeriod } from '@/types/adminStats'
import { AdminRequestError } from '../AdminRequestError'
import { useAdminQuery } from '../useAdminQuery'
import { FileTypeTable } from './FileTypeTable'
import { PeriodSelector } from './PeriodSelector'
import { SummaryCards } from './SummaryCards'
import { getStatsRange } from './statsData'

export function StatsPage() {
  const [selection, setSelection] = useState(() => ({
    period: 30 as StatsPeriod,
    ...getStatsRange(30),
  }))
  const { period, from, to } = selection
  const load = useCallback(
    (signal: AbortSignal) => getAdminStatistics(from, to, signal),
    [from, to],
  )
  const { state, reload } = useAdminQuery(load)

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto px-7 py-6">
      <PageHeader
        crumb="관리자 > 대시보드"
        title="이용·분석 통계"
        right={
          <PeriodSelector
            period={period}
            from={from}
            to={to}
            onChange={(value) => {
              setSelection({ period: value, ...getStatsRange(value) })
            }}
          />
        }
      />
      {state.status === 'loading' && (
        <Card className="px-5 py-8">
          <p role="status">통계를 불러오고 있어요.</p>
        </Card>
      )}
      {state.status === 'error' && (
        <AdminRequestError
          error={state.error}
          message="통계를 불러오지 못했어요."
          onRetry={reload}
        />
      )}
      {state.status === 'success' && (
        <>
          {!state.data.hasData && (
            <p role="status" className="type-body-14 text-ink-2">
              이 기간에는 이용·분석 기록이 없어요.
            </p>
          )}
          <SummaryCards stats={state.data} />
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
            {['일별 분석 요청', '실패 원인'].map((title) => (
              <Card key={title} className="flex flex-col gap-3 px-5 py-5">
                <h2 className="type-heading-17 text-ink">{title}</h2>
                <p className="type-body-14 text-ink-2">통계 미제공</p>
              </Card>
            ))}
          </div>
          <FileTypeTable fileTypes={state.data.analysis.byFileType} />
        </>
      )}
    </div>
  )
}
