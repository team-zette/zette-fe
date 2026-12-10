import { Badge, Button, Card } from '@/components/ui'
import type { AnalysisJobFailure } from '@/types/analysisJob'

export function AnalysisFailedCard({
  timedOut,
  failure,
  onRetry,
}: {
  timedOut: boolean
  failure: AnalysisJobFailure | null
  onRetry: () => void
}) {
  return (
    <Card role="alert">
      <div className="flex items-center gap-2">
        <Badge tone="failed">{timedOut ? '시간 초과' : '분석 실패'}</Badge>
        <h1 className="type-heading-17 text-ink">분석을 끝내지 못했어요</h1>
      </div>
      <p className="mt-2 type-body-14 text-ink-2">
        {failure?.message ?? (timedOut ? '분석 시간이 초과됐어요.' : '문서 분석에 실패했어요.')}
      </p>
      {failure?.reuploadGuide && (
        <p className="type-body-14 text-ink-2">
          {failure.reuploadGuide === 'USE_DIFFERENT_FILE'
            ? '다른 파일을 올려 주세요.'
            : '같은 파일을 다시 올려 보세요.'}
        </p>
      )}
      <Button size="sm" className="mt-3" onClick={onRetry}>
        다시 올리기
      </Button>
    </Card>
  )
}
