import { Placeholder } from '@/components/layout/Placeholder'
import { AIBubble } from '@/components/ui'

/** 기능 2.2 · Figma 「분석 진행 화면 v1」 「분석 실패 화면 v1」 */
export function AnalyzingPage() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="flex w-[620px] flex-col gap-[18px]">
        <AIBubble>
          <strong>2026_청년월세지원_모집공고.pdf</strong>(4쪽)를 읽고 있어요. 보통 1분 안에 끝나요.
        </AIBubble>
        <Placeholder figmaFrame="분석 진행 화면 v1 · 진행 카드" featureIds="2.2" />
      </div>
    </div>
  )
}
