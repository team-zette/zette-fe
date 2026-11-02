import { Card } from '@/components/ui'

/** 아직 구현하지 않은 화면 자리 표시 */
export function Placeholder({ figmaFrame, featureIds }: { figmaFrame: string; featureIds: string }) {
  return (
    <Card className="grid flex-1 place-items-center border-2 border-dashed border-line-strong bg-surface-soft">
      <div className="text-center">
        <p className="type-heading-17 text-ink">구현 예정</p>
        <p className="mt-1 type-body-13 text-ink-2">
          Figma 「{figmaFrame}」 · 기능 {featureIds}
        </p>
      </div>
    </Card>
  )
}
