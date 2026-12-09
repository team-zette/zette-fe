import { Fragment, useId, useState, type ReactNode, type Ref } from 'react'
import { Lock, Quote, TriangleAlert } from 'lucide-react'
import { Badge, Button, Card, Input } from '@/components/ui'
import {
  DATE_FIELDS,
  FIELD_LABEL,
  STATUS_LABEL,
  STATUS_TONE,
  getDisplayValue,
  getEmptyValueText,
  getHighlights,
  getLocationParts,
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
  onConfirm: (value: string) => void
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
  // 날짜 글자를 고치면 구조화된 날짜가 비어서 일정에 들어가지 않아요.
  const dateEdited =
    DATE_FIELDS.includes(item.field) && value !== '' && value !== (item.sourceValue ?? '')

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

      {item.reviewRequired && item.reviewNote && (
        <Card tone="emphasis" className="flex gap-2.5">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-review-ink" />
          <div>
            <p className="type-body-14 text-review-ink">왜 검토가 필요한가요?</p>
            <p className="mt-0.5 type-body-13 text-ink">{item.reviewNote}</p>
          </div>
        </Card>
      )}

      <div>
        <FieldLabel>원문 근거</FieldLabel>
        {item.evidenceQuote ? (
          <>
            <Card tone="soft" className="mt-1.5">
              <Quote aria-hidden className="size-4 text-brand" strokeWidth={2.5} />
              <p className="mt-1.5 type-body-14 text-ink">
                <HighlightedQuote quote={item.evidenceQuote} highlights={getHighlights(item)} />
              </p>
            </Card>
            {locationParts.length > 0 && (
              <ul aria-label="원문 위치" className="mt-2 flex flex-wrap gap-1.5">
                {locationParts.map((location) => (
                  <li
                    key={location}
                    className="rounded-full bg-excluded px-2.5 py-0.5 type-caption text-ink-2"
                  >
                    {location}
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <Card tone="soft" className="mt-1.5 type-body-14 text-ink-2">
            원문에서 근거를 찾지 못했어요. 값을 직접 확인해 주세요.
          </Card>
        )}
      </div>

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
      </div>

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
        {dateEdited && (
          <p className="mt-1.5 type-caption text-ink-2">
            날짜를 직접 고친 항목은 아직 일정에 자동으로 들어가지 않아요.
          </p>
        )}
      </div>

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
            disabled={pending || value === ''}
            onClick={() => onConfirm(value)}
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
