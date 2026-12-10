import { Badge, Button, Card } from '@/components/ui'
import type { AnalysisJobResponse } from '@/types/analysisJob'
import { getFailureBadge, getFailureDescription } from './analysisSteps'

export interface AnalysisFailedCardProps {
  job: AnalysisJobResponse
  onRetry: () => void
}

/** 분석 실패 · 시간 초과로 멈췄을 때 */
export function AnalysisFailedCard({ job, onRetry }: AnalysisFailedCardProps) {
  // 시간 초과는 서버가 '같은 파일로 재시도'로 보내지만, 설명이 '나눠서 올려 보세요'라 버튼도 맞춰요.
  const timedOut = job.status === 'TIMED_OUT' || job.failure?.code === 'ANALYSIS_TIMED_OUT'
  const sameFile = job.failure?.reuploadGuide === 'RETRY_SAME_FILE'
  const retryLabel = timedOut
    ? '파일 나눠서 다시 올리기'
    : sameFile
      ? '같은 파일 다시 올리기'
      : '다른 파일 올리기'

  return (
    <Card role="alert">
      <div className="flex items-center gap-2">
        <Badge tone="failed">{getFailureBadge(job)}</Badge>
        <h1 className="type-heading-17 text-ink">분석을 끝내지 못했어요</h1>
      </div>
      <p className="mt-2 type-body-14 text-ink-2">{getFailureDescription(job.failure)}</p>
      <p className="mt-1 type-caption text-ink-2">{job.fileName}</p>
      <Button size="sm" className="mt-3" onClick={onRetry}>
        {retryLabel}
      </Button>
    </Card>
  )
}
