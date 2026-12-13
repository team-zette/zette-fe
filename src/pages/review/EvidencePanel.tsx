import { Fragment, useId, useState, type Ref } from 'react'
import { Lock, Quote, TriangleAlert } from 'lucide-react'
import { Badge, Button, Card } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { NormalizedValue } from '@/types/analysis'
import {
  EMPTY_DATE_DRAFT,
  buildNormalizedDate,
  formatDateDraft,
  getCurrentNormalized,
  getDateFieldKind,
  isSameDraft,
  toDateDraft,
  validateDateDraft,
  type DateDraft,
} from './dateValue'
import { DateValueEditor } from './DateValueEditor'
import { getDocumentDetails } from './reviewDocuments'
import {
  FIELD_LABEL,
  STATUS_LABEL,
  STATUS_TONE,
  getDisplayValue,
  getDocumentDisplayValue,
  getEmptyValueText,
  getHighlights,
  getItemStatusDescription,
  getLocationParts,
  getReviewExplanation,
  getReviewStatus,
  type ReviewItem,
} from './reviewItems'

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** 근거 문장에서 highlights 부분만 형광펜(<mark>)으로 칠해요. */
function HighlightedQuote({ quote, highlights = [] }: { quote: string; highlights?: string[] }) {
  const terms = highlights.filter((term) => term && term !== quote)
  if (terms.length === 0) return <>{quote}</>

  const pattern = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'g')
  return (
    <>
      {quote
        .split(pattern)
        .map((part, index) =>
          terms.includes(part) ? (
            <mark key={index}>{part}</mark>
          ) : (
            <Fragment key={index}>{part}</Fragment>
          ),
        )}
    </>
  )
}

const labelClass = 'type-body-14 font-semibold text-ink'

export interface EvidencePanelProps {
  item: ReviewItem
  /** 서버에 저장하는 중이면 버튼을 막아요. */
  pending: boolean
  /** 목록의 '수정'을 누르면 이 입력창으로 포커스를 옮겨요. */
  inputRef: (element: HTMLInputElement | HTMLTextAreaElement | null) => void
  panelRef: Ref<HTMLElement>
  /** 날짜 항목은 달력에서 고른 구조화 값을 같이 넘겨요. 글자 항목은 undefined */
  onConfirm: (value: string, normalizedValue?: NormalizedValue | null) => void
  onExclude: () => void
}

export function EvidencePanel({
  item,
  pending,
  inputRef,
  panelRef,
  onConfirm,
  onExclude,
}: EvidencePanelProps) {
  const [draft, setDraft] = useState(getDisplayValue(item))
  const draftId = useId()
  const value = draft.trim()
  const status = getReviewStatus(item)
  const locationParts = getLocationParts(item)
  const reviewExplanation = getReviewExplanation(item)
  const extractionStatus = getItemStatusDescription(item)
  const original = { ...item, editedValue: null }
  const document = getDocumentDetails(original)

  // 기간 · 최종 마감일은 달력으로 고쳐요.
  const dateKind = getDateFieldKind(item.field)
  const [dates, setDates] = useState(() =>
    dateKind ? toDateDraft(dateKind, item) : EMPTY_DATE_DRAFT,
  )
  // 글자를 직접 고치기 전까지는 고른 날짜로 글자를 자동으로 채워요.
  const [memoTouched, setMemoTouched] = useState(false)
  const dateError = dateKind ? validateDateDraft(dateKind, dates) : null

  function handleDatesChange(next: DateDraft) {
    setDates(next)
    if (!dateKind || memoTouched) return
    const auto = formatDateDraft(dateKind, next)
    if (auto) setDraft(auto)
  }

  function handleConfirm() {
    if (!dateKind) {
      onConfirm(value)
      return
    }
    // 저장 후 확정만 다시 할 때는 서버에 저장된 구조화 값을 재사용해요.
    const normalized = isSameDraft(dates, toDateDraft(dateKind, item))
      ? getCurrentNormalized(item)
      : buildNormalizedDate(dateKind, dates)
    onConfirm(value, normalized)
  }

  return (
    <aside
      aria-label="근거 확인"
      ref={panelRef}
      tabIndex={-1}
      className="flex min-h-0 min-w-0 flex-col rounded-xl border border-line bg-surface focus-visible:outline-2 focus-visible:outline-brand"
    >
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
        <div>
          <p className="type-caption text-ink-2">근거 확인</p>
          <h2 className="type-heading-20 text-ink">{FIELD_LABEL[item.field]}</h2>
        </div>
        <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
        <a
          href="#review-item-list"
          className="w-full rounded-sm type-body-13 text-brand-dark underline focus-visible:outline-2 focus-visible:outline-brand xl:hidden"
        >
          항목 목록으로
        </a>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-5 p-4 sm:px-5 xl:overflow-y-auto">
        {reviewExplanation.length > 0 && (
          <Card tone="emphasis" className="flex gap-2.5">
            <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-review-ink" />
            <div>
              <h3 className="type-body-14 font-semibold text-review-ink">확인해 주세요</h3>
              <ul className="mt-1 space-y-1 text-sm leading-relaxed wrap-anywhere text-ink">
                {reviewExplanation.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </div>
          </Card>
        )}

        <div>
          <h3 className={labelClass}>원문 근거</h3>
          {item.evidenceQuote ? (
            <Card tone="soft" className="mt-1.5">
              <Quote aria-hidden className="size-4 text-brand" strokeWidth={2.5} />
              <blockquote className="mt-2 text-base leading-[1.7] wrap-anywhere whitespace-pre-wrap text-ink">
                <HighlightedQuote quote={item.evidenceQuote} highlights={getHighlights(item)} />
              </blockquote>
            </Card>
          ) : (
            <Card tone="soft" className="mt-1.5 type-body-14 text-ink-2">
              원문에서 근거를 찾지 못했어요. 값을 직접 확인해 주세요.
            </Card>
          )}
        </div>

        {locationParts.length > 0 && (
          <details className="rounded-md border border-line px-3 py-2">
            <summary className="cursor-pointer rounded-sm type-body-13 font-semibold text-ink focus-visible:outline-2 focus-visible:outline-brand">
              원문 위치
            </summary>
            <ul aria-label="원문 위치" className="mt-2 space-y-1">
              {[...new Set(locationParts)].map((location) => (
                <li key={location} className="type-body-13 wrap-anywhere text-ink-2">
                  {location}
                </li>
              ))}
            </ul>
          </details>
        )}

        <div>
          <h3 className={labelClass}>
            문서에서 읽은 내용
          </h3>
          {document ? (
            <div className="mt-1.5 space-y-1 wrap-anywhere whitespace-pre-wrap">
              <p className="type-body-14 font-semibold text-ink">{document.name}</p>
              {document.requiredness && <p className="type-caption text-ink-2">{document.requiredness}</p>}
              {document.condition && <p className="type-body-13 text-ink-2">제출 조건: {document.condition}</p>}
              {document.formats && <p className="type-body-13 text-ink-2">제출 가능 형식: {document.formats}</p>}
              {document.recency && document.recency !== document.condition && (
                <p className="type-body-13 text-ink-2">발급 기준: {document.recency}</p>
              )}
            </div>
          ) : (
            <p className="mt-1.5 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-ink">
              {getDocumentDisplayValue(original) ??
                (item.sourceValue && item.sourceValue === item.evidenceQuote
                  ? '위 원문 근거와 같아요.'
                  : (item.sourceValue ?? getEmptyValueText(item)))}
            </p>
          )}
          {item.sourceValue && extractionStatus && (
            <p className="mt-1 type-caption text-ink-2">{extractionStatus}</p>
          )}
        </div>

        {dateKind ? (
          <DateValueEditor
            kind={dateKind}
            dates={dates}
            onDatesChange={handleDatesChange}
            memo={draft}
            onMemoChange={(memo) => {
              setMemoTouched(true)
              setDraft(memo)
            }}
            inputRef={inputRef}
            dateError={dateError}
          />
        ) : (
          <div>
            <label htmlFor={draftId} className={labelClass}>
              수정할 내용
            </label>
            <textarea
              id={draftId}
              ref={inputRef}
              value={draft}
              placeholder="확정할 값을 입력해 주세요"
              onChange={(event) => setDraft(event.target.value)}
              aria-invalid={value === '' || undefined}
              rows={3}
              className={cn(
                'mt-1.5 block w-full resize-y rounded-md border bg-surface px-3 py-2 text-sm leading-relaxed text-ink focus-visible:outline-2 focus-visible:outline-brand',
                value === '' ? 'border-error' : 'border-line',
              )}
            />
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-col gap-2 border-t border-line p-4 sm:px-5">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="lg"
            disabled={pending || status === 'excluded'}
            onClick={onExclude}
          >
            제외
          </Button>
          <Button
            variant="brand"
            size="lg"
            className="flex-1"
            disabled={pending || value === '' || !!dateError}
            onClick={handleConfirm}
          >
            {pending ? '저장하는 중…' : '이 값으로 확정'}
          </Button>
        </div>
        <p className="flex gap-1.5 type-caption text-ink-2">
          <Lock aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          원본 파일은 삭제돼서 근거 문장과 위치만 보관하고 있어요.
        </p>
      </div>
    </aside>
  )
}
