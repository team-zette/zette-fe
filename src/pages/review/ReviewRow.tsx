import type { ReactNode } from 'react'
import { Badge, Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDateDraft, getDateFieldKind, toDateDraft } from './dateValue'
import { getDocumentDetails } from './reviewDocuments'
import {
  STATUS_LABEL,
  STATUS_TONE,
  getReviewDisplayValue,
  getEligibilityDetails,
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
  documentLayout?: boolean
  commonDocumentCondition?: string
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
  documentLayout,
  commonDocumentCondition,
}: ReviewRowProps) {
  const status = getReviewStatus(item)
  const value = getReviewDisplayValue(item)
  const eligibility = getEligibilityDetails(item)
  const extractionStatus = value ? getItemStatusDescription(item) : undefined
  const dateKind = getDateFieldKind(item.field)
  const dateLabel = dateKind ? formatDateDraft(dateKind, toDateDraft(dateKind, item)) : ''
  const highlighted = status === 'needs_review'
  const isDraft = highlighted || status === 'awaiting_confirmation'
  const document = documentLayout ? getDocumentDetails(item) : undefined

  return (
    <li
      aria-busy={pending || undefined}
      className={cn(
        'relative flex min-w-0 flex-col border-l-4 px-3 first:rounded-t-xl last:rounded-b-xl sm:px-4',
        document ? 'gap-1 py-2 md:flex-row md:items-start md:gap-3' : 'gap-2 py-3',
        ROW_BG[status],
        selected ? (highlighted ? 'border-review' : 'border-brand') : 'border-transparent',
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? 'true' : undefined}
        className={cn(
          'flex min-w-0 flex-col items-start gap-2 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-brand',
          document && 'md:flex-1',
        )}
      >
        <span className={cn('flex flex-wrap items-center gap-2', !document && 'md:min-h-[34px] md:pr-40')}>
          <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
          {document?.requiredness && <span className="type-caption text-ink-2">{document.requiredness}</span>}
          {dateKind === 'deadline' && (
            <span className="type-caption text-brand-dark">최종 마감일</span>
          )}
        </span>
        {dateKind && (
          <span className="type-heading-17 wrap-anywhere text-ink">
            {dateLabel || (dateKind === 'deadline' ? '마감일 미확정' : '기간 미확정')}
          </span>
        )}
        <span className="max-w-full min-w-0">
          {eligibility && (
            <span className="block type-body-14 font-semibold wrap-anywhere text-ink">{eligibility.title}</span>
          )}
          <span
            className={cn(
              'block text-base leading-[1.65] wrap-anywhere whitespace-pre-wrap',
              document && 'font-semibold',
              status === 'excluded' || !value ? 'text-ink-2' : 'text-ink',
            )}
          >
            {document?.name ?? (value !== dateLabel || !dateLabel ? value || getEmptyValueText(item) : null)}
          </span>
          {document?.condition && document.condition !== commonDocumentCondition && (
            <span className="block type-body-13 wrap-anywhere whitespace-pre-wrap text-ink-2">
              제출 조건: {document.condition}
            </span>
          )}
          {document?.formats && (
            <span className="block type-body-13 wrap-anywhere text-ink-2">제출 가능 형식: {document.formats}</span>
          )}
          {document?.recency && document.recency !== document.condition && (
            <span className="block type-body-13 wrap-anywhere whitespace-pre-wrap text-ink-2">
              발급 기준: {document.recency}
            </span>
          )}
          {extractionStatus && (
            <span className="block type-caption text-ink-2">{extractionStatus}</span>
          )}
        </span>
      </button>

      <div className={cn('flex flex-wrap items-center justify-end gap-1', document ? 'md:flex-none' : 'md:absolute md:top-3 md:right-4')}>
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
