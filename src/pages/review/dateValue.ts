import { formatDate, formatDateTime, toKstDateInput } from '@/lib/format'
import type { AnalysisFieldKey, AnalysisItem, NormalizedValue } from '@/types/analysis'

/**
 * 기간 · 최종 마감일은 일정을 만드는 데 쓰여서, 글자 대신 달력으로 고쳐요.
 * 백엔드는 확정값의 normalizedValue.{dateType, startIso, endIso} 로 일정을 만들고,
 * 확정 글자(text)는 일정 이름이 돼요.
 */
export type DateFieldKind = 'period' | 'deadline'

/** 달력 입력칸 값. 'YYYY-MM-DD' · 'HH:mm', 비어 있으면 '' */
export interface DateDraft {
  /** 기간: 시작일 / 마감: 마감일 */
  start: string
  /** 기간의 끝나는 날 */
  end: string
  /** 마감 시각 (선택) */
  time: string
}

export const EMPTY_DATE_DRAFT: DateDraft = { start: '', end: '', time: '' }

export function getDateFieldKind(field: AnalysisFieldKey): DateFieldKind | null {
  if (field === 'periods') return 'period'
  if (field === 'finalDeadlines') return 'deadline'
  return null
}

/** 지금 쓰이는 구조화 값 — 수정값이 있으면 수정값 쪽 (글자만 고쳤으면 null) */
export function getCurrentNormalized(item: AnalysisItem): NormalizedValue | null {
  return item.editedValue ? item.editedValue.normalizedValue : item.normalizedValue
}

function readIso(value: NormalizedValue | null, key: 'startIso' | 'endIso') {
  const raw = value?.[key]
  return typeof raw === 'string' && raw ? raw : null
}

/** 지금 값으로 달력 입력칸을 채워요. 날짜를 못 읽은 항목이면 비어 있어요. */
export function toDateDraft(kind: DateFieldKind, item: AnalysisItem): DateDraft {
  const normalized = getCurrentNormalized(item)
  const startIso = readIso(normalized, 'startIso')
  const endIso = readIso(normalized, 'endIso')

  if (kind === 'period') {
    return {
      start: startIso ? toKstDateInput(startIso).date : '',
      end: endIso ? toKstDateInput(endIso).date : '',
      time: '',
    }
  }
  // 백엔드와 같게: 기간 모양(date_range)이면 끝나는 날이 마감이에요.
  const deadlineIso = normalized?.dateType === 'date_range' ? endIso : (startIso ?? endIso)
  if (!deadlineIso) return EMPTY_DATE_DRAFT
  const { date, time } = toKstDateInput(deadlineIso)
  return { start: date, end: '', time }
}

export function isSameDraft(a: DateDraft, b: DateDraft) {
  return a.start === b.start && a.end === b.end && a.time === b.time
}

/** 고른 날짜가 이상하면 안내 문구, 괜찮으면 null */
export function validateDateDraft(kind: DateFieldKind, draft: DateDraft) {
  if (kind === 'period') {
    if (!draft.start && draft.end) return '시작일을 골라 주세요.'
    if (draft.start && draft.end && draft.end < draft.start) return '끝나는 날이 시작일보다 빨라요.'
  }
  if (kind === 'deadline' && !draft.start && draft.time) return '마감일을 골라 주세요.'
  return null
}

function toDeadlineIso(draft: DateDraft) {
  return draft.time ? `${draft.start}T${draft.time}:00+09:00` : draft.start
}

/** 고른 날짜로 보여 줄 글자를 만들어요. (예: 12.10(목) – 12.20(일), 12.20(일) 18:00까지) */
export function formatDateDraft(kind: DateFieldKind, draft: DateDraft) {
  if (!draft.start) return ''
  if (kind === 'period') {
    return draft.end && draft.end !== draft.start
      ? `${formatDate(draft.start)} – ${formatDate(draft.end)}`
      : formatDate(draft.start)
  }
  return draft.time
    ? `${formatDateTime(toDeadlineIso(draft))}까지`
    : `${formatDate(draft.start)}까지`
}

/**
 * 고른 날짜로 백엔드에 보낼 구조화 값을 만들어요. AI가 주는 모양과 같아요.
 * 날짜를 안 골랐으면 null — 확정은 되지만 일정에는 들어가지 않아요.
 */
export function buildNormalizedDate(kind: DateFieldKind, draft: DateDraft): NormalizedValue | null {
  if (!draft.start) return null
  const common = { timezone: 'Asia/Seoul', conflictValues: [], notes: null }
  if (kind === 'period') {
    return {
      dateType: 'date_range',
      startIso: draft.start,
      endIso: draft.end || draft.start,
      precision: 'date',
      ...common,
    }
  }
  const iso = toDeadlineIso(draft)
  return {
    dateType: draft.time ? 'exact_datetime' : 'exact_date',
    startIso: iso,
    endIso: iso,
    precision: draft.time ? 'minute' : 'date',
    ...common,
  }
}
