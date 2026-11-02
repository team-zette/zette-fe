import { PageHeader } from '@/components/layout/PageHeader'
import { Placeholder } from '@/components/layout/Placeholder'

/** 기능 4.1 · Figma 「체크리스트 화면 v1」 */
export function ChecklistPage() {
  return (
    <>
      <aside className="flex w-[290px] shrink-0 flex-col gap-1.5 bg-surface-soft px-[18px] py-[26px]">
        <h2 className="px-2 pb-2 type-heading-17">내 체크리스트</h2>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col gap-4 px-7 py-[22px]">
        <PageHeader crumb="체크리스트 > 청년 월세 지원 모집 공고" title="월세 지원, 이렇게 준비해요" />
        <Placeholder figmaFrame="체크리스트 화면 v1" featureIds="4.1" />
      </div>
    </>
  )
}
