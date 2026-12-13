import { ArrowRight, CalendarClock, CalendarRange, ClipboardList, FileText, Send, TriangleAlert, Users } from 'lucide-react'
import type { AnalysisFieldKey } from '@/types/analysis'
import { formatDateDraft, toDateDraft, type DateFieldKind } from './dateValue'
import { getDocumentDetails } from './reviewDocuments'
import { summarizedSchedule } from './reviewScheduleSummary'
import { getDisplayValue, getEligibilityDetails, getEmptyValueText, getReviewDisplayValue, getReviewStatus, type ReviewItem } from './reviewItems'

const QUESTIONS = [
  { field: 'eligibilityConditions', title: '신청 대상', unit: '조건', icon: Users },
  { field: 'requiredDocuments', title: '제출 서류', unit: '서류', icon: FileText },
  { field: 'applicationMethods', title: '신청 방법', unit: '방법', icon: Send },
  { field: 'requiredActions', title: '해야 할 일', unit: '항목', icon: ClipboardList },
] as const

function hasDocumentDetails(item: ReviewItem) {
  const value = item.editedValue ? item.editedValue.normalizedValue : item.normalizedValue
  return Boolean(value && (
    value.requiredness === 'conditional' || value.requiredness === 'optional' ||
    value.condition || value.recencyRequirement || value.alternativeGroupId ||
    value.alternativeSetOperator || value.alternativeBundleId || value.alternativeClauseId ||
    value.bundleOperator || value.clauseOperator
  ))
}

function PreviewText({ text, label = '전체 문장 읽기' }: { text: string; label?: string }) {
  const content = <p className="type-body-14 leading-relaxed wrap-anywhere whitespace-pre-wrap text-ink">{text}</p>
  if (text.length <= 180) return content
  return (
    <details className="min-w-0">
      <summary className="cursor-pointer rounded-sm type-body-14 font-semibold text-brand-dark focus-visible:outline-2 focus-visible:outline-brand">
        {label}
      </summary>
      <div className="mt-1">{content}</div>
    </details>
  )
}

function dateText(items: ReviewItem[], kind: DateFieldKind) {
  if (items.length > 1) return `${items.length}개 · 상세에서 확인`
  const [item] = items
  if (!item) return '표시할 정보 없음'
  if (!getDisplayValue(item)) return getEmptyValueText(item)
  return (
    formatDateDraft(kind, toDateDraft(kind, item)) ||
    (kind === 'deadline' ? '마감일 미확정' : '기간 미확정')
  )
}

function needsReview(item: ReviewItem) {
  const status = getReviewStatus(item)
  return status === 'needs_review' || status === 'reconfirm'
}

function methodPreview(items: ReviewItem[]) {
  if (items.length !== 2 || items.some((item) => item.editedValue || needsReview(item) ||
    item.itemStatus !== 'PRESENT')) return
  const [first, second] = items.map((item) => item.normalizedValue)
  if (!first || !second || first.channel !== 'online' || second.channel !== first.channel ||
      first.actor !== second.actor || first.notes || second.notes ||
      [first, second].some((value) => Array.isArray(value.prohibitedChannels) && value.prohibitedChannels.length)) return
  const endpoints = [first.endpoint, second.endpoint]
  if (!endpoints.every((value): value is string => typeof value === 'string' && !!value.trim())) return
  const [general, detail] = endpoints.map((value) => value.trim()).sort((a, b) => a.length - b.length)
  const path = detail.split(/\s*>\s*/)
  if (path.length < 2 || path[0] !== general || !path.every(Boolean)) return
  const normalize = (text: string) => text.replace(/\s+/g, '')
  if (!items.some((item) => normalize(item.evidenceQuote ?? '').includes(normalize(detail)))) return
  return `온라인 신청 · ${path.join(' → ')}`
}

function eligibilityPreviews(items: ReviewItem[]) {
  const byQuote = new Map<string, ReviewItem[]>()
  for (const item of items) {
    const key = !item.editedValue && item.evidenceQuote && item.sourceLocation
      ? JSON.stringify([item.evidenceQuote, item.sourceLocation])
      : `item:${item.itemId}`
    byQuote.set(key, [...(byQuote.get(key) ?? []), item])
  }
  const groups = [...byQuote.values()]
  const quantitative = ([item]: ReviewItem[]) =>
    ['at_least', 'at_most', 'between'].includes(String(item.normalizedValue?.comparator))
  const preferred = new Set<ReviewItem[]>()
  for (const group of [...groups.slice(0, 1), ...groups.filter(quantitative), ...groups]) {
    if (preferred.size === 4) break
    preferred.add(group)
  }
  return groups.filter((group) => preferred.has(group))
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
    { field: 'finalDeadlines', title: '신청 마감일', kind: 'deadline', icon: CalendarClock },
    { field: 'periods', title: '기간', kind: 'period', icon: CalendarRange },
  ] as const

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 pb-8">
      <dl className="grid auto-rows-fr gap-2 sm:grid-cols-2">
        {dates.map(({ field, title, kind, icon: Icon }) => {
          const entries = forField(field)
          const summary = summarizedSchedule(entries, kind)
          return (
            <div key={field} className="min-w-0 rounded-xl border border-line bg-surface px-4 py-3">
              <dt className="flex items-center gap-2 type-body-14 font-semibold text-ink-2">
                <Icon aria-hidden className={`size-4 shrink-0 ${kind === 'deadline' ? 'text-brand-dark' : 'text-ink-2'}`} />
                {title}
              </dt>
              <dd>
                <button
                  type="button"
                  onClick={() => onOpenField(field)}
                  className={`mt-1 block rounded-sm text-left wrap-anywhere hover:underline focus-visible:outline-2 focus-visible:outline-brand ${kind === 'deadline' ? 'type-heading-26 text-brand-dark' : 'type-heading-20 text-ink'}`}
                >
                  {summary?.label ?? dateText(entries, kind)}
                </button>
                {summary?.sharedValue && <p className="mt-1 type-caption text-ink-2">같은 마감일 · 관련 항목 {entries.length}개</p>}
                {Boolean(summary?.pending) && <p className="mt-1 type-caption text-review-ink">미확정 기간 {summary?.pending}개 · 별도 일정인지 상세에서 확인</p>}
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

      <div className="grid gap-2 sm:grid-cols-2">
        {QUESTIONS.map(({ field, title, unit, icon: Icon }) => {
          const entries = forField(field)
          const populated = entries.filter((item) => Boolean(getDisplayValue(item).trim() ||
            getDocumentDetails(item)?.name))
          const isDocuments = field === 'requiredDocuments'
          const representative = populated[0]
          const eligibility = field === 'eligibilityConditions' ? eligibilityPreviews(populated) : []
          const route = field === 'applicationMethods' ? methodPreview(populated) : undefined
          const previews = isDocuments ? populated.slice(0, 3) : populated.slice(0, 1)
          const fieldReviewCount = entries.filter(needsReview).length
          const hasException = entries.some((item) => item.reviewReasons?.includes('exception_complex'))
          const hasConditions = isDocuments && populated.some(hasDocumentDetails)
          return (
            <section key={field} className="flex min-w-0 flex-col rounded-xl border border-line bg-surface px-4 py-3">
              <h2 className="flex items-center gap-2 type-heading-17 text-ink">
                <Icon aria-hidden className="size-4 shrink-0 text-brand-dark" />
                {title}
              </h2>
              <div className="mt-2 flex-1">
                {isDocuments && previews.length > 0 ? (
                  <ul className="list-disc space-y-1 pl-5">
                    {previews.map((item) => (
                      <li key={item.itemId}><PreviewText text={getDocumentDetails(item)?.name || getDisplayValue(item)} label="서류 내용 펼쳐 보기" /></li>
                    ))}
                  </ul>
                ) : eligibility.length ? (
                  <ul className="space-y-2">
                    {eligibility.map(([item, ...related]) => {
                      const details = related.length ? undefined : getEligibilityDetails(item)
                      return <li key={item.itemId}>
                        {details && <p className="type-body-14 font-semibold wrap-anywhere text-ink">{details.title}</p>}
                        <PreviewText text={related.length ? (item.evidenceQuote ?? getDisplayValue(item)) : getReviewDisplayValue(item)} />
                      </li>
                    })}
                  </ul>
                ) : representative ? (
                  <PreviewText text={route ?? (field === 'applicationMethods' && !representative.editedValue
                    ? getReviewDisplayValue(representative).replace(/^\s*\d+(?:\.\d+)*[.)]\s+/, '')
                    : getReviewDisplayValue(representative))} />
                ) : (
                  <p className="type-body-14 text-ink-2">{entries[0] ? getEmptyValueText(entries[0]) : '표시할 정보 없음'}</p>
                )}
                {hasConditions && (
                  <p className="mt-1 type-caption text-ink-2">추가 제출 조건이 있습니다. 상세 검토에서 적용 조건을 확인해 주세요.</p>
                )}
                {field === 'eligibilityConditions' && populated.length > 1 ? (
                  <p className="mt-1 type-caption text-ink-2">적용 조건과 예외는 전체 목록에서 확인해 주세요.</p>
                ) : hasException && (
                  <p className="mt-1 type-caption text-ink-2">상세 검토에서 나에게 적용되는 예외를 확인해 주세요.</p>
                )}
                {fieldReviewCount > 0 && (
                  <p className="mt-1 type-caption font-semibold text-review-ink">검토 필요 {fieldReviewCount}개</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onOpenField(field)}
                className="mt-2 inline-flex min-h-8 items-center gap-2 self-start rounded-sm type-body-14 font-semibold text-brand-dark hover:underline focus-visible:outline-2 focus-visible:outline-brand"
              >
                {populated.length ? `전체 ${unit} ${populated.length}개 보기` : '상세에서 확인'}
                <ArrowRight aria-hidden className="size-4 shrink-0" />
              </button>
            </section>
          )
        })}
      </div>
    </div>
  )
}
