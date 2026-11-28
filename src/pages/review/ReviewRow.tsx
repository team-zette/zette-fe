import type { ReactNode } from 'react'
import { Badge, Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { ExtractedItem, ItemStatus } from '@/types/analysis'
import { STATUS_LABEL, STATUS_TONE, getDisplayValue, getLocationText } from './reviewItems'

const ROW_BG: Record<ItemStatus, string> = {
  needs_review: 'bg-review-soft',
  reconfirm: 'bg-reconfirm-soft',
  confirmed: 'bg-surface hover:bg-surface-soft',
  excluded: 'bg-surface hover:bg-surface-soft',
}

function TextButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-sm px-2 py-1 type-body-13 text-ink-2 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
    >
      {children}
    </button>
  )
}

export interface ReviewRowProps {
  item: ExtractedItem
  selected: boolean
  onSelect: () => void
  onEdit: () => void
  onConfirm: () => void
  onExclude: () => void
  onRevert: () => void
}

export function ReviewRow({
  item,
  selected,
  onSelect,
  onEdit,
  onConfirm,
  onExclude,
  onRevert,
}: ReviewRowProps) {
  return (
    <li
      className={cn(
        'flex items-center gap-3 border-l-4 py-3 pr-4 transition-colors',
        ROW_BG[item.status],
        selected
          ? item.status === 'needs_review'
            ? 'border-review'
            : 'border-brand'
          : 'border-transparent',
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? 'true' : undefined}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-brand"
      >
        <span className="flex w-24 shrink-0 justify-center">
          <Badge tone={STATUS_TONE[item.status]}>{STATUS_LABEL[item.status]}</Badge>
        </span>
        <span className="min-w-0">
          <span
            className={cn(
              'block truncate type-body-15',
              item.status === 'excluded' ? 'text-ink-2' : 'text-ink',
            )}
          >
            {getDisplayValue(item)}
          </span>
          <span className="block type-caption text-ink-2">{getLocationText(item)}</span>
        </span>
      </button>

      <div className="flex shrink-0 items-center gap-1">
        {item.status === 'needs_review' && (
          <>
            <TextButton onClick={onEdit}>수정</TextButton>
            <TextButton onClick={onExclude}>제외</TextButton>
            <Button variant="outline" size="sm" className="ml-1" onClick={onConfirm}>
              확정
            </Button>
          </>
        )}
        {item.status === 'confirmed' && <TextButton onClick={onEdit}>수정</TextButton>}
        {item.status === 'reconfirm' && (
          <>
            <TextButton onClick={onRevert}>되돌리기</TextButton>
            <Button variant="outline" size="sm" className="ml-1" onClick={onConfirm}>
              다시 확정
            </Button>
          </>
        )}
        {item.status === 'excluded' && <TextButton onClick={onRevert}>되돌리기</TextButton>}
      </div>
    </li>
  )
}
