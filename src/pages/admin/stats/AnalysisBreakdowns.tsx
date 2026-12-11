import { Card } from '@/components/ui'
import { formatNumber } from '@/lib/format'
import type { AdminStatisticsResponse } from '@/types/adminStats'
import { DailyRequestsChart } from './DailyRequestsChart'

const FAILURE_LABELS: Record<string, string> = {
  INVALID_DOCUMENT: '분석할 수 없는 문서',
  DOCUMENT_UNREADABLE: '문서 읽기 실패',
  OCR_FAILED: '글자 인식 실패',
  ANALYSIS_FAILED: '분석 실패',
  ANALYSIS_TIMED_OUT: '분석 시간 초과',
}

type Breakdowns = Pick<AdminStatisticsResponse['analysis'], 'daily' | 'failureByCode'>

export function AnalysisBreakdowns({ daily, failureByCode }: Breakdowns) {
  const maxFailures = Math.max(1, ...(failureByCode ?? []).map(({ count }) => count))

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card className="flex flex-col gap-3 px-5 py-5">
        <h2 className="type-heading-17 text-ink">일별 분석 요청</h2>
        <p className="type-body-13 text-ink-2">한국 시간(KST) 기준 작업 접수일</p>
        {!daily?.length ? (
          <p className="type-body-14 text-ink-2">
            {daily ? '일별 요청 데이터가 없어요.' : '통계 미제공'}
          </p>
        ) : (
          <DailyRequestsChart daily={daily} />
        )}
      </Card>

      <Card className="flex flex-col gap-3 px-5 py-5">
        <h2 className="type-heading-17 text-ink">실패 원인</h2>
        {!failureByCode?.length ? (
          <p className="type-body-14 text-ink-2">
            {failureByCode ? '집계된 실패 원인이 없어요.' : '통계 미제공'}
          </p>
        ) : (
          <ul className="flex flex-col gap-3.5">
            {/* 많은 원인부터 보여 주고, 막대 길이는 가장 많은 원인을 꽉 찬 길이로 잡아요. */}
            {[...failureByCode]
              .sort((a, b) => b.count - a.count)
              .map(({ failureCode, count }) => (
                <li key={failureCode}>
                  <div className="flex justify-between gap-3 type-body-14 text-ink">
                    <span>{FAILURE_LABELS[failureCode] ?? failureCode}</span>
                    <span className="shrink-0 tabular-nums">{formatNumber(count)}건</span>
                  </div>
                  <div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-excluded">
                    <div
                      className="h-full rounded-full bg-chart-fail"
                      style={{ width: `${(count / maxFailures) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
