import type { ReactNode } from 'react'
import { Badge, Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import {
  STATUS_LABEL,
  STATUS_TONE,
  getDisplayValue,
  getEmptyValueText,
  getItemStatusDescription,
  getLocationText,
  getReviewStatus,
  type ReviewItem,
  type ReviewStatus,
} from './reviewItems'

const ROW_BG: Record<ReviewStatus, string> = {
  awaiting_confirmation: 'bg-surface hover:bg-surface-soft',
  needs_review: 'bg-review-soft',
  reconfirm: 'bg-reconfirm-soft',
  confirmed: 'bg-surface hover:bg-surface-soft',
  excluded: 'bg-surface hover:bg-surface-soft',
}

function TextButton({
  onClick,
  disabled,
  children,
}: {
  onClick: () => void
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="rounded-sm px-2 py-1 type-body-13 text-ink-2 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-50"
    >
      {children}
    </button>
  )
}

export interface ReviewRowProps {
  item: ReviewItem
  selected: boolean
  /** 서버에 저장하는 중이면 버튼을 막아요. */
  pending: boolean
  onSelect: () => void
  onEdit: () => void
  onConfirm: () => void
  onExclude: () => void
  onRevert: () => void
}

export function ReviewRow({
  item,
  selected,
  pending,
  onSelect,
  onEdit,
  onConfirm,
  onExclude,
  onRevert,
}: ReviewRowProps) {
  const status = getReviewStatus(item)
  const value = getDisplayValue(item)
  const extractionStatus = value ? getItemStatusDescription(item) : undefined
  // AI가 검토가 필요하다고 한 항목만 노란 배경으로 강조해요.
  const highlighted = status === 'needs_review'
  const isDraft = highlighted || status === 'awaiting_confirmation'

  return (
    <li
      aria-busy={pending || undefined}
      className={cn(
        'flex items-center gap-3 border-l-4 py-3 pr-4 transition-colors',
        ROW_BG[status],
        selected ? (highlighted ? 'border-review' : 'border-brand') : 'border-transparent',
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? 'true' : undefined}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-brand"
      >
        <span className="flex w-24 shrink-0 justify-center">
          <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
        </span>
        <span className="min-w-0">
          <span
            className={cn(
              'block truncate type-body-15',
              status === 'excluded' || !value ? 'text-ink-2' : 'text-ink',
            )}
          >
            {value || getEmptyValueText(item)}
          </span>
          {extractionStatus && (
            <span className="block type-caption text-ink-2">{extractionStatus}</span>
          )}
          <span className="block truncate type-caption text-ink-2">{getLocationText(item)}</span>
        </span>
      </button>

      <div className="flex shrink-0 items-center gap-1">
        {isDraft && (
          <>
            <TextButton onClick={onEdit} disabled={pending}>
              수정
            </TextButton>
            <TextButton onClick={onExclude} disabled={pending}>
              제외
            </TextButton>
            <Button
              variant="outline"
              size="sm"
              className="ml-1"
              disabled={pending}
              onClick={onConfirm}
            >
              확정
            </Button>
          </>
        )}
        {status === 'confirmed' && (
          <TextButton onClick={onEdit} disabled={pending}>
            수정
          </TextButton>
        )}
        {status === 'reconfirm' && (
          <>
            <TextButton onClick={onRevert} disabled={pending}>
              되돌리기
            </TextButton>
            <Button
              variant="outline"
              size="sm"
              className="ml-1"
              disabled={pending}
              onClick={onConfirm}
            >
              다시 확정
            </Button>
          </>
        )}
        {status === 'excluded' && (
          <>
            <TextButton onClick={onRevert} disabled={pending}>
              되돌리기
            </TextButton>
            {item.confirmationStatus === 'DRAFT' && (
              <Button variant="outline" size="sm" disabled={pending} onClick={onConfirm}>
                제외 확정
              </Button>
            )}
          </>
        )}
      </div>
    </li>
  )
}
