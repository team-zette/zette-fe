import { useId, type Ref } from 'react'
import { Input } from '@/components/ui'
import type { DateDraft, DateFieldKind } from './dateValue'
import { TimeSelect } from './TimeSelect'

function SmallLabel({ htmlFor, children }: { htmlFor: string; children: string }) {
  return (
    <label htmlFor={htmlFor} className="type-caption text-ink-2">
      {children}
    </label>
  )
}

export interface DateValueEditorProps {
  kind: DateFieldKind
  dates: DateDraft
  onDatesChange: (dates: DateDraft) => void
  /** 화면 · 일정 이름에 쓰일 글자. 날짜를 고르면 자동으로 채워져요. */
  memo: string
  onMemoChange: (memo: string) => void
  /** 목록의 '수정'을 누르면 첫 달력 칸으로 포커스를 옮겨요. */
  inputRef: Ref<HTMLInputElement>
  dateError: string | null
}

/** 기간 · 최종 마감일의 '내 수정값' — 달력으로 날짜를 고르고, 보여 줄 글자는 메모로 */
export function DateValueEditor({
  kind,
  dates,
  onDatesChange,
  memo,
  onMemoChange,
  inputRef,
  dateError,
}: DateValueEditorProps) {
  const startId = useId()
  const endId = useId()
  const memoId = useId()
  const hintId = useId()

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-1.5 type-caption text-ink-2">내 수정값</legend>

      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <SmallLabel htmlFor={startId}>{kind === 'period' ? '시작일' : '마감일'}</SmallLabel>
          <Input
            id={startId}
            ref={inputRef}
            type="date"
            value={dates.start}
            onChange={(event) => onDatesChange({ ...dates, start: event.target.value })}
            error={!!dateError}
            aria-describedby={hintId}
            className="mt-1"
          />
        </div>
        {kind === 'period' && (
          <>
            <span aria-hidden className="pb-3 type-body-14 text-ink-2">
              –
            </span>
            <div className="min-w-0 flex-1">
              <SmallLabel htmlFor={endId}>끝나는 날</SmallLabel>
              <Input
                id={endId}
                type="date"
                value={dates.end}
                min={dates.start || undefined}
                onChange={(event) => onDatesChange({ ...dates, end: event.target.value })}
                error={!!dateError}
                aria-describedby={hintId}
                className="mt-1"
              />
            </div>
          </>
        )}
        {kind === 'deadline' && (
          <div className="w-28 shrink-0">
            <SmallLabel htmlFor={endId}>시각 (선택)</SmallLabel>
            <TimeSelect
              id={endId}
              value={dates.time}
              onChange={(time) => onDatesChange({ ...dates, time })}
              aria-describedby={hintId}
              className="mt-1"
            />
          </div>
        )}
      </div>

      <div>
        <SmallLabel htmlFor={memoId}>보여 줄 글자</SmallLabel>
        <Input
          id={memoId}
          value={memo}
          placeholder="예: 상시 모집, 선착순 마감 시까지"
          onChange={(event) => onMemoChange(event.target.value)}
          error={memo.trim() === ''}
          className="mt-1"
        />
      </div>

      <p
        id={hintId}
        role={dateError ? 'alert' : undefined}
        className={dateError ? 'type-caption text-error' : 'type-caption text-ink-2'}
      >
        {dateError ??
          (dates.start
            ? '고른 날짜로 일정을 만들어요. 글자는 일정 이름으로 쓰여요.'
            : '날짜를 고르지 않으면 일정에는 들어가지 않아요.')}
      </p>
    </fieldset>
  )
}
