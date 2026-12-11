import { ArrowRight, TriangleAlert } from 'lucide-react'
import type { AnalysisFieldKey } from '@/types/analysis'
import { formatDateDraft, toDateDraft, type DateFieldKind } from './dateValue'
import { getDocumentDisplayValue, getDisplayValue, getEmptyValueText, getReviewDisplayValue, getReviewStatus, type ReviewItem } from './reviewItems'

const QUESTIONS = [
  { field: 'eligibilityConditions', title: '누가 신청할 수 있나요?' },
  { field: 'requiredDocuments', title: '어떤 서류가 필요한가요?' },
  { field: 'applicationMethods', title: '어떻게 신청하나요?' },
  { field: 'requiredActions', title: '무엇을 해야 하나요?' },
] as const

function itemText(item: ReviewItem) {
  return getReviewDisplayValue(item) || getEmptyValueText(item)
}

function dateText(items: ReviewItem[], kind: DateFieldKind) {
  if (items.length > 1) return `${items.length}개 · 상세에서 확인`
  const [item] = items
  if (!item) return '표시할 정보 없음'
  if (!getDisplayValue(item)) return getEmptyValueText(item)
  return (
    formatDateDraft(kind, toDateDraft(kind, item)) ||
    (kind === 'deadline' ? '마감일 미확정' : '신청 기간 미확정')
  )
}

function needsReview(item: ReviewItem) {
  const status = getReviewStatus(item)
  return status === 'needs_review' || status === 'reconfirm'
}

export function ReviewSummary({
  items,
  onOpenField,
  onOpenNeedsReview,
}: {
  items: ReviewItem[]
  onOpenField: (field: AnalysisFieldKey) => void
  onOpenNeedsReview: () => void
}) {
  const forField = (field: AnalysisFieldKey) =>
    items.filter((item) => item.field === field && !item.excluded)
  const reviewCount = items.filter(needsReview).length
  const dates = [
    { field: 'finalDeadlines', title: '신청 마감일', kind: 'deadline' },
    { field: 'periods', title: '신청 기간', kind: 'period' },
  ] as const

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 pb-8">
      <dl className="grid gap-4 rounded-xl bg-surface px-4 py-5 sm:grid-cols-2 sm:px-6">
        {dates.map(({ field, title, kind }) => {
          const entries = forField(field)
          return (
            <div key={field}>
              <dt className="type-body-14 font-semibold text-ink-2">{title}</dt>
              <dd>
                <button
                  type="button"
                  onClick={() => onOpenField(field)}
                  className="mt-1 block rounded-sm text-left type-heading-20 wrap-anywhere text-ink hover:underline focus-visible:outline-2 focus-visible:outline-brand"
                >
                  {dateText(entries, kind)}
                </button>
                {entries.some(needsReview) && (
                  <p className="mt-1 type-caption text-review-ink">검토 필요</p>
                )}
              </dd>
            </div>
          )
        })}
      </dl>

      {reviewCount > 0 && (
        <button
          type="button"
          onClick={onOpenNeedsReview}
          className="flex items-center gap-3 rounded-lg bg-review-soft px-4 py-3 text-left text-review-ink focus-visible:outline-2 focus-visible:outline-brand"
        >
          <TriangleAlert aria-hidden className="size-4 shrink-0" />
          <span className="flex-1 type-body-14 font-semibold">
            확인이 필요한 항목 {reviewCount}개
          </span>
          <ArrowRight aria-hidden className="size-4 shrink-0" />
        </button>
      )}

      <div className="divide-y divide-line">
        {QUESTIONS.map(({ field, title }) => {
          const entries = forField(field)
          const [first, ...remaining] = entries
          const documents = field === 'requiredDocuments' && entries.length > 1
            ? entries.filter((item) => getDocumentDisplayValue(item) !== undefined)
            : []
          const showFirst = first && (field !== 'requiredDocuments' || entries.length === 1)
          return (
            <section key={field} className="py-4 first:pt-0">
              <h2 className="type-heading-17 text-ink">{title}</h2>
              {documents.length > 0 ? (
                <ul className="mt-2 list-disc space-y-1 pl-5 type-body-14 wrap-anywhere text-ink">
                  {documents.map((item) => (
                    <li key={item.itemId}>{itemText(item)}</li>
                  ))}
                </ul>
              ) : showFirst ? (
                <>
                  {itemText(first).length > 220 ? (
                    <details className="mt-2">
                      <summary className="cursor-pointer rounded-sm type-body-14 font-semibold text-brand-dark focus-visible:outline-2 focus-visible:outline-brand">
                        전체 문장 읽기
                      </summary>
                      <p className="mt-2 text-base leading-relaxed wrap-anywhere whitespace-pre-wrap text-ink">
                        {itemText(first)}
                      </p>
                    </details>
                  ) : (
                    <p className="mt-2 text-base leading-relaxed wrap-anywhere whitespace-pre-wrap text-ink">
                      {itemText(first)}
                    </p>
                  )}
                  {needsReview(first) && (
                    <p className="mt-1 type-caption text-review-ink">검토 필요</p>
                  )}
                </>
              ) : entries.length === 0 ? (
                <p className="mt-2 type-body-14 text-ink-2">표시할 정보 없음</p>
              ) : null}
              <button
                type="button"
                onClick={() => onOpenField(field)}
                className="mt-2 inline-flex min-h-8 items-center gap-2 rounded-sm type-body-14 font-semibold text-brand-dark hover:underline focus-visible:outline-2 focus-visible:outline-brand"
              >
                {remaining.length > 0 ? `전체 ${entries.length}개 보기` : '상세에서 확인'}
                <ArrowRight aria-hidden className="size-4" />
              </button>
            </section>
          )
        })}
      </div>
    </div>
  )
}
