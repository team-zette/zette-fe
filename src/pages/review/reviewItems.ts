import type { BadgeTone } from '@/components/ui'
import { ApiError } from '@/lib/api'
import type {
  AnalysisFieldKey,
  AnalysisItem,
  AnalysisItemValue,
  AnalysisResultResponse,
  NormalizedValue,
} from '@/types/analysis'

/** 화면에서 쓰는 항목 상태 — 배지와 1:1 */
export type ReviewStatus = 'needs_review' | 'reconfirm' | 'confirmed' | 'excluded'

export type ReviewFilter = ReviewStatus | 'all'

/** 목록에서 쓰기 편하게 어느 필드의 항목인지 붙여 둬요. */
export type ReviewItem = AnalysisItem & { field: AnalysisFieldKey }

export const STATUS_ORDER: ReviewStatus[] = ['needs_review', 'reconfirm', 'confirmed', 'excluded']

export const STATUS_LABEL: Record<ReviewStatus, string> = {
  needs_review: '검토 필요',
  reconfirm: '재확정 필요',
  confirmed: '확정',
  excluded: '제외',
}

export const STATUS_TONE: Record<ReviewStatus, BadgeTone> = {
  needs_review: 'review',
  reconfirm: 'reconfirm',
  confirmed: 'confirmed',
  excluded: 'excluded',
}

export const FIELD_ORDER: AnalysisFieldKey[] = [
  'eligibilityConditions',
  'periods',
  'finalDeadlines',
  'requiredDocuments',
  'applicationMethods',
  'requiredActions',
]

export const FIELD_LABEL: Record<AnalysisFieldKey, string> = {
  eligibilityConditions: '신청 대상·조건',
  periods: '신청 기간',
  finalDeadlines: '최종 마감일',
  requiredDocuments: '제출 서류',
  applicationMethods: '신청 방법',
  requiredActions: '해야 할 일',
}

/** 목록에서 묶어 보여 주는 단위 */
export const REVIEW_SECTIONS: { title: string; fields: AnalysisFieldKey[] }[] = [
  { title: '신청 대상·조건', fields: ['eligibilityConditions'] },
  { title: '기간 · 최종 마감일', fields: ['periods', 'finalDeadlines'] },
  { title: '제출 서류', fields: ['requiredDocuments'] },
  { title: '신청 방법', fields: ['applicationMethods'] },
  { title: '해야 할 일', fields: ['requiredActions'] },
]

export function toReviewItems(result: AnalysisResultResponse): ReviewItem[] {
  return FIELD_ORDER.flatMap((field) =>
    (result.fields[field] ?? []).map((item) => ({ ...item, field })),
  )
}

/**
 * 배지 상태.
 * - 제외한 항목은 확정 여부와 상관없이 '제외'
 * - 확정 후 값을 바꾸면 '재확정 필요'
 * - 확정 전(DRAFT)은 모두 '검토 필요' — 처음부터 확정된 항목은 없어요.
 */
export function getReviewStatus(item: AnalysisItem): ReviewStatus {
  if (item.confirmationStatus === 'NEEDS_RECONFIRM') return 'reconfirm'
  if (item.excluded) return 'excluded'
  if (item.confirmationStatus === 'CONFIRMED') return 'confirmed'
  return 'needs_review'
}

/** 화면에 보여 줄 값: 사용자가 고친 값이 있으면 그 값, 없으면 AI가 읽은 값 */
export function getDisplayValue(item: AnalysisItem) {
  return item.editedValue?.text ?? item.sourceValue ?? ''
}

/** 값이 없을 때 대신 보여 줄 문구 */
export function getEmptyValueText(item: AnalysisItem) {
  return item.itemStatus === 'NOT_APPLICABLE' ? '해당 없음' : '문서에서 찾지 못했어요'
}

/** 값 없이 확정하면 409 ITEM_HAS_NO_VALUE 가 나요. 먼저 값을 입력받아야 해요. */
export function needsValueBeforeConfirm(item: AnalysisItem) {
  return (
    !item.excluded &&
    item.editedValue === null &&
    (item.itemStatus === 'NOT_FOUND' || item.itemStatus === 'NOT_APPLICABLE')
  )
}

/** 원문 위치 조각: p.1 · 신청 안내 · 표 2 · 3번째 문단 */
export function getLocationParts(item: AnalysisItem): string[] {
  const location = item.sourceLocation
  if (!location) return []
  const parts: string[] = []
  if (location.page != null) parts.push(`p.${location.page}`)
  if (location.section) parts.push(location.section)
  if (location.tableIndex != null) parts.push(`표 ${location.tableIndex + 1}`)
  else if (location.paragraphIndex != null) parts.push(`${location.paragraphIndex + 1}번째 문단`)
  if (location.locationNote) parts.push(location.locationNote)
  return parts
}

/** 목록 행 아래 한 줄: 원문 p.1 · 신청 안내 */
export function getLocationText(item: AnalysisItem) {
  const location = item.sourceLocation
  if (!item.evidenceQuote || !location) return '원문 근거 없음'
  const parts = [location.page != null && `원문 p.${location.page}`, location.section].filter(
    Boolean,
  )
  return parts.length > 0 ? parts.join(' · ') : '원문 위치 정보 없음'
}

/** 근거 문장에서 칠할 부분 — AI가 읽은 값과 위치 문장 */
export function getHighlights(item: AnalysisItem) {
  const quote = item.evidenceQuote ?? ''
  return [item.sourceValue, item.sourceLocation?.locatorText].filter(
    (term): term is string => !!term && quote.includes(term),
  )
}

/**
 * 입력한 값으로 수정값을 만들어요.
 * - AI 값과 같으면 null (수정 취소)
 * - 지금 수정값과 같으면 그대로
 * - 글자만 고친 경우(normalizedValue 를 안 넘김) 구조화 값은 비워요.
 *   글자와 다른 날짜가 남아 있으면 일정이 틀리게 만들어지니까요.
 * - 날짜 항목은 달력에서 고른 구조화 값을 같이 넘겨요.
 */
export function toEditedValue(
  item: AnalysisItem,
  text: string,
  normalizedValue?: NormalizedValue | null,
): AnalysisItemValue | null {
  if (normalizedValue === undefined) {
    if (text === item.sourceValue) return null
    if (item.editedValue && text === item.editedValue.text) return item.editedValue
    return { text, normalizedValue: null }
  }
  if (text === item.sourceValue && isSameValue(normalizedValue, item.normalizedValue)) return null
  const next = { text, normalizedValue }
  return item.editedValue && isSameValue(next, item.editedValue) ? item.editedValue : next
}

/** 서버가 돌려준 JSON 끼리 비교 — 키 순서가 같으니 문자열로 비교해도 돼요. */
export function isSameValue(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function countByStatus(items: AnalysisItem[]): Record<ReviewStatus, number> {
  const counts: Record<ReviewStatus, number> = {
    needs_review: 0,
    reconfirm: 0,
    confirmed: 0,
    excluded: 0,
  }
  for (const item of items) counts[getReviewStatus(item)] += 1
  return counts
}

/** 처음 열 때 고를 항목: 검토가 필요한 항목 먼저 */
export function getInitialSelectedId(items: ReviewItem[]) {
  return (
    items.find((item) => getReviewStatus(item) === 'needs_review' && item.reviewRequired) ??
    items.find((item) => getReviewStatus(item) === 'needs_review') ??
    items[0]
  )?.itemId
}

/** 항목 수정 · 확정 실패 문구 */
export function getItemErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 401) return '로그인이 풀렸어요. 다시 로그인해 주세요.'
    if (error.code === 'ITEM_HAS_NO_VALUE')
      return '문서에서 찾지 못한 항목은 값을 입력한 뒤 확정해 주세요.'
    if (error.code === 'RESULT_NOT_READY') return '아직 분석이 끝나지 않은 문서예요.'
    if (error.status === 404) return '항목을 찾을 수 없어요. 새로고침해 주세요.'
  }
  return '저장하지 못했어요. 잠시 후 다시 시도해 주세요.'
}
