import { Card, ProgressBar } from '@/components/ui'
import { formatNumber } from '@/lib/format'
import type { AdminStatisticsResponse } from '@/types/adminStats'

const FAILURE_LABELS: Record<string, string> = {
  INVALID_DOCUMENT: '분석할 수 없는 문서',
  DOCUMENT_UNREADABLE: '문서 읽기 실패',
  OCR_FAILED: '글자 인식 실패',
  ANALYSIS_FAILED: '분석 실패',
  ANALYSIS_TIMED_OUT: '분석 시간 초과',
}

type Breakdowns = Pick<AdminStatisticsResponse['analysis'], 'daily' | 'failureByCode'>

export function AnalysisBreakdowns({ daily, failureByCode }: Breakdowns) {
  const maxRequests = Math.max(1, ...(daily ?? []).map(({ requestCount }) => requestCount))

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
          <ul className="flex max-h-56 flex-col gap-2 overflow-y-auto pr-2">
            {daily.map(({ date, requestCount }) => (
              <li key={date} className="flex items-center gap-3 type-body-14 text-ink">
                <time dateTime={date} className="shrink-0 tabular-nums">
                  {date}
                </time>
                <div aria-hidden className="min-w-0 flex-1">
                  <ProgressBar value={(requestCount / maxRequests) * 100} />
                </div>
                <span className="min-w-12 shrink-0 text-right tabular-nums">
                  {formatNumber(requestCount)}건
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="flex flex-col gap-3 px-5 py-5">
        <h2 className="type-heading-17 text-ink">실패 원인</h2>
        {!failureByCode?.length ? (
          <p className="type-body-14 text-ink-2">
            {failureByCode ? '집계된 실패 원인이 없어요.' : '통계 미제공'}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {failureByCode.map(({ failureCode, count }) => (
              <li key={failureCode} className="flex justify-between gap-3 type-body-14 text-ink">
                <span>{FAILURE_LABELS[failureCode] ?? failureCode}</span>
                <span className="shrink-0 tabular-nums">{formatNumber(count)}건</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
