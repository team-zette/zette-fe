import { ProgressBar } from '@/components/ui'
import { cn } from '@/lib/cn'

/**
 * Figma: 문서 목록 카드 — 선택됨(흰 배경) / 선택 안 됨(투명)
 * 패딩 14·12 · 간격 6 · radius-lg 16 · 너비 238 (패널 290 − 좌우 26)
 */
export interface ChecklistListItemProps {
  title: string
  doneCount: number
  totalCount: number
  /** 예: 'D-16 · 10.16 마감' | '모두 완료' */
  caption: string
  selected?: boolean
  onSelect?: () => void
}

export function ChecklistListItem({
  title,
  doneCount,
  totalCount,
  caption,
  selected = false,
  onSelect,
}: ChecklistListItemProps) {
  const pct = totalCount ? (doneCount / totalCount) * 100 : 0

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected || undefined}
      className={cn(
        'flex w-full flex-col items-start gap-1.5 rounded-lg px-3 py-3.5 text-left transition-colors',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand',
        selected ? 'bg-surface' : 'hover:bg-surface/60',
      )}
    >
      {/* TODO(Figma 확인): 제목·숫자 텍스트 스타일, #000000 직접 값 → 토큰 */}
      <p className="type-body-14 text-ink">{title}</p>
      <div className="flex w-full items-center gap-1.5">
        <ProgressBar value={pct} label={`${title} 진행률`} className="min-w-0 flex-1" />
        <span className="type-caption text-ink">
          {doneCount}/{totalCount}
        </span>
      </div>
      <p className="type-caption text-brand">{caption}</p>
    </button>
  )
}
