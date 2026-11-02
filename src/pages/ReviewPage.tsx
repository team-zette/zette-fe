import { PageHeader } from '@/components/layout/PageHeader'
import { Placeholder } from '@/components/layout/Placeholder'
import { AIBubble, Badge } from '@/components/ui'

/** 기능 3.1 · 3.2 · Figma 「검토 화면 v1」 */
export function ReviewPage() {
  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-4 px-7 pt-[22px]">
        <PageHeader
          crumb="내 문서 > 청년 월세 지원 모집 공고"
          title="공고를 이렇게 읽었어요"
          right={
            <p className="text-right type-caption text-ink-2">
              2026_청년월세지원_모집공고.pdf
              <br />
              9.30 14:02 분석 · 원본 삭제됨
            </p>
          }
        />
        <AIBubble>
          항목 13개를 찾았어요. 검토 필요 2개를 먼저 봐 주세요. <strong>확정한 항목만</strong>{' '}
          체크리스트와 일정에 들어가요.
        </AIBubble>
        <Placeholder figmaFrame="검토 화면 v1 · 목록" featureIds="3.1 · 3.2" />
      </div>
      <aside className="flex w-[410px] shrink-0 flex-col gap-4 border-l border-line bg-surface p-6">
        <div className="flex items-center justify-between">
          <h2 className="type-heading-20">근거 확인</h2>
          <Badge tone="review" />
        </div>
      </aside>
    </>
  )
}
