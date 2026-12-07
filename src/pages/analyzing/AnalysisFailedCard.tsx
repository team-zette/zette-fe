import { Badge, Button, Card } from '@/components/ui'

export interface AnalysisFailedCardProps {
  onRetry: () => void
}

/** 분석 시간 한도(3분)를 넘겨 멈췄을 때 */
export function AnalysisFailedCard({ onRetry }: AnalysisFailedCardProps) {
  return (
    <Card role="alert">
      <div className="flex items-center gap-2">
        <Badge tone="failed">시간 초과</Badge>
        <h1 className="type-heading-17 text-ink">분석을 끝내지 못했어요</h1>
      </div>
      <p className="mt-2 type-body-14 text-ink-2">
        3분 안에 끝나지 않아 멈췄어요. 올린 파일은 이미 삭제했어요. 필요한 쪽만 나눠서 올려 보세요.
      </p>
      <Button size="sm" className="mt-3" onClick={onRetry}>
        다시 올리기
      </Button>
    </Card>
  )
}
