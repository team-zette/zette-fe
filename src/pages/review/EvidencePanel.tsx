import { Fragment, useId, useState, type ReactNode, type Ref } from 'react'
import { Lock, Quote, TriangleAlert } from 'lucide-react'
import { Badge, Button, Card, Input } from '@/components/ui'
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
import {
  FIELD_LABEL,
  STATUS_LABEL,
  STATUS_TONE,
  getDisplayValue,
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
  const terms = highlights.filter(Boolean)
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

function FieldLabel({ children }: { children: ReactNode }) {
  return <p className="type-caption text-ink-2">{children}</p>
}

export interface EvidencePanelProps {
  item: ReviewItem
  /** 서버에 저장하는 중이면 버튼을 막아요. */
  pending: boolean
  /** 목록의 '수정'을 누르면 이 입력창으로 포커스를 옮겨요. */
  inputRef: Ref<HTMLInputElement>
  /** 날짜 항목은 달력에서 고른 구조화 값을 같이 넘겨요. 글자 항목은 undefined */
  onConfirm: (value: string, normalizedValue?: NormalizedValue | null) => void
  onExclude: () => void
}

export function EvidencePanel({
  item,
  pending,
  inputRef,
  onConfirm,
  onExclude,
}: EvidencePanelProps) {
  const [draft, setDraft] = useState(getDisplayValue(item))
  const aiValueId = useId()
  const draftId = useId()
  const value = draft.trim()
  const status = getReviewStatus(item)
  const locationParts = getLocationParts(item)
  const reviewExplanation = getReviewExplanation(item)
  const extractionStatus = getItemStatusDescription(item)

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
      className="flex w-[410px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-line bg-surface p-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="type-heading-20">근거 확인</h2>
        <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
      </div>

      <div>
        <FieldLabel>항목</FieldLabel>
        <p className="mt-1.5 type-body-15 text-ink">{FIELD_LABEL[item.field]}</p>
      </div>

      {reviewExplanation.length > 0 && (
        <Card tone="emphasis" className="flex gap-2.5">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-review-ink" />
          <div>
            <p className="type-body-14 text-review-ink">왜 검토가 필요한가요?</p>
            <ul className="mt-0.5 space-y-1 type-body-13 text-ink">
              {reviewExplanation.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>
        </Card>
      )}

      <div>
        <FieldLabel>원문 근거</FieldLabel>
        {item.evidenceQuote ? (
          <Card tone="soft" className="mt-1.5">
            <Quote aria-hidden className="size-4 text-brand" strokeWidth={2.5} />
            <p className="mt-1.5 type-body-14 text-ink">
              <HighlightedQuote quote={item.evidenceQuote} highlights={getHighlights(item)} />
            </p>
          </Card>
        ) : (
          <Card tone="soft" className="mt-1.5 type-body-14 text-ink-2">
            원문에서 근거를 찾지 못했어요. 값을 직접 확인해 주세요.
          </Card>
        )}
      </div>

      {locationParts.length > 0 && (
        <div>
          <FieldLabel>원문 위치</FieldLabel>
          <ul aria-label="원문 위치" className="mt-1.5 flex flex-wrap gap-1.5">
            {[...new Set(locationParts)].map((location) => (
              <li
                key={location}
                className="rounded-full bg-excluded px-2.5 py-0.5 type-caption wrap-anywhere text-ink-2"
              >
                {location}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <label htmlFor={aiValueId} className="type-caption text-ink-2">
          AI가 읽은 값
        </label>
        <Input
          id={aiValueId}
          readOnly
          value={item.sourceValue ?? getEmptyValueText(item)}
          className="mt-1.5"
        />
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
          <label htmlFor={draftId} className="type-caption text-ink-2">
            내 수정값
          </label>
          <Input
            id={draftId}
            ref={inputRef}
            value={draft}
            placeholder="확정할 값을 입력해 주세요"
            onChange={(event) => setDraft(event.target.value)}
            error={value === ''}
            className="mt-1.5"
          />
        </div>
      )}

      <div className="mt-auto flex flex-col gap-3 pt-4">
        <div className="flex gap-2">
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
