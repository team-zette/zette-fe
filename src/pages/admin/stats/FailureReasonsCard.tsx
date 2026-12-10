import { Card } from '@/components/ui'
import { formatNumber } from '@/lib/format'
import type { AdminStatsResponse } from '@/types/adminStats'
import { FAILURE_REASON_LABEL, FILE_TYPE_LABEL } from './statsData'

export interface FailureReasonsCardProps {
  reasons: AdminStatsResponse['failureReasons']
  topTimeoutFileType: AdminStatsResponse['topTimeoutFileType']
}

export function FailureReasonsCard({ reasons, topTimeoutFileType }: FailureReasonsCardProps) {
  // 막대 길이는 가장 많은 원인을 꽉 찬 길이로 잡아요.
  const max = Math.max(1, ...reasons.map((reason) => reason.count))

  return (
    <Card className="flex min-w-0 flex-col gap-4 px-5 py-5">
      <h2 className="type-heading-17 text-ink">실패 원인</h2>
      <ul className="flex flex-col gap-3.5">
        {reasons.map(({ reason, count }) => (
          <li key={reason}>
            <div className="flex items-center justify-between type-body-14 text-ink">
              <span>{FAILURE_REASON_LABEL[reason]}</span>
              <span>{formatNumber(count)}</span>
            </div>
            <div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-excluded">
              <div
                className="h-full rounded-full bg-chart-fail"
                style={{ width: `${(count / max) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      {topTimeoutFileType && (
        <p className="type-caption text-ink-2">
          시간 초과의 {Math.round(topTimeoutFileType.ratio * 100)}%가{' '}
          {topTimeoutFileType.fileType === 'IMAGE'
            ? '이미지 파일이에요.'
            : `${FILE_TYPE_LABEL[topTimeoutFileType.fileType]} 파일이에요.`}
        </p>
      )}
    </Card>
  )
}
