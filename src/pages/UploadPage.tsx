import { PageHeader } from '@/components/layout/PageHeader'
import { Placeholder } from '@/components/layout/Placeholder'
import { AIBubble } from '@/components/ui'

/** 기능 2.1 · Figma 「업로드 화면 v1」 */
export function UploadPage() {
  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-4 px-7 py-[22px]">
        <PageHeader crumb="문서 올리기" title="어떤 공고를 정리해 드릴까요?" />
        <AIBubble>
          공고문 파일을 하나 올려 주세요.{' '}
          <strong>신청 대상 · 기간 · 마감일 · 제출 서류 · 신청 방법 · 해야 할 일</strong>을 찾아
          드릴게요. 원본은 분석이 끝나면 바로 지워요.
        </AIBubble>
        <Placeholder figmaFrame="업로드 화면 v1 · 드롭존" featureIds="2.1" />
      </div>
      <aside className="w-[340px] shrink-0 border-l border-line bg-surface p-6">
        <h2 className="type-heading-17">최근 문서</h2>
      </aside>
    </>
  )
}
