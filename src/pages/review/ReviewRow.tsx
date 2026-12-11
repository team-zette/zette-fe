import type { ReactNode } from 'react'
import { Badge, Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDateDraft, getDateFieldKind, toDateDraft } from './dateValue'
import {
  STATUS_LABEL,
  STATUS_TONE,
  getReviewDisplayValue,
  getEmptyValueText,
  getItemStatusDescription,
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
      className="min-h-[34px] rounded-sm px-2 type-body-13 text-ink-2 transition-colors hover:bg-surface-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-50"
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
  const value = getReviewDisplayValue(item)
  const extractionStatus = value ? getItemStatusDescription(item) : undefined
  const dateKind = getDateFieldKind(item.field)
  const dateLabel = dateKind ? formatDateDraft(dateKind, toDateDraft(dateKind, item)) : ''
  const highlighted = status === 'needs_review'
  const isDraft = highlighted || status === 'awaiting_confirmation'

  return (
    <li
      aria-busy={pending || undefined}
      className={cn(
        'relative flex min-w-0 flex-col gap-2 border-l-4 px-3 py-3 first:rounded-t-xl last:rounded-b-xl sm:px-4',
        ROW_BG[status],
        selected ? (highlighted ? 'border-review' : 'border-brand') : 'border-transparent',
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? 'true' : undefined}
        className="flex min-w-0 flex-col items-start gap-2 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-brand"
      >
        <span className="flex flex-wrap items-center gap-2 md:min-h-[34px] md:pr-40">
          <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
          {dateKind === 'deadline' && (
            <span className="type-caption text-brand-dark">최종 마감일</span>
          )}
        </span>
        {dateKind && (
          <span className="type-heading-17 wrap-anywhere text-ink">
            {dateLabel || (dateKind === 'deadline' ? '마감일 미확정' : '신청 기간 미확정')}
          </span>
        )}
        <span className="max-w-full min-w-0">
          <span
            className={cn(
              'block text-base leading-[1.65] wrap-anywhere whitespace-pre-wrap',
              status === 'excluded' || !value ? 'text-ink-2' : 'text-ink',
            )}
          >
            {value !== dateLabel || !dateLabel ? value || getEmptyValueText(item) : null}
          </span>
          {extractionStatus && (
            <span className="block type-caption text-ink-2">{extractionStatus}</span>
          )}
        </span>
      </button>

      <div className="flex flex-wrap items-center justify-end gap-1 md:absolute md:top-3 md:right-4">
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
