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
export type ReviewStatus =
  'awaiting_confirmation' | 'needs_review' | 'reconfirm' | 'confirmed' | 'excluded'

export type ReviewFilter = ReviewStatus | 'all' | 'attention'

/** 목록에서 쓰기 편하게 어느 필드의 항목인지 붙여 둬요. */
export type ReviewItem = AnalysisItem & { field: AnalysisFieldKey }

export const STATUS_ORDER: ReviewStatus[] = [
  'awaiting_confirmation',
  'needs_review',
  'reconfirm',
  'confirmed',
  'excluded',
]

export const STATUS_LABEL: Record<ReviewStatus, string> = {
  awaiting_confirmation: '확인 대기',
  needs_review: '검토 필요',
  reconfirm: '재확정 필요',
  confirmed: '확정',
  excluded: '제외',
}

export const STATUS_TONE: Record<ReviewStatus, BadgeTone> = {
  awaiting_confirmation: 'excluded',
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
  periods: '기간',
  finalDeadlines: '최종 마감일',
  requiredDocuments: '제출 서류',
  applicationMethods: '신청 방법',
  requiredActions: '해야 할 일',
}

export function toReviewItems(result: AnalysisResultResponse): ReviewItem[] {
  return FIELD_ORDER.flatMap((field) =>
    (result.fields[field] ?? []).map((item) => ({ ...item, field })),
  )
}

/**
 * 배지 상태.
 * - 재확정이 필요한 변경은 현재 제외 여부와 관계없이 먼저 표시해요.
 * - 초안은 AI 검토 플래그에 따라 '검토 필요' 또는 '확인 대기'예요.
 */
export function getReviewStatus(item: AnalysisItem): ReviewStatus {
  if (item.confirmationStatus === 'NEEDS_RECONFIRM') return 'reconfirm'
  if (item.excluded) return 'excluded'
  if (item.confirmationStatus === 'CONFIRMED') return 'confirmed'
  return item.reviewRequired ? 'needs_review' : 'awaiting_confirmation'
}

/** 화면에 보여 줄 값: 사용자가 고친 값이 있으면 그 값, 없으면 AI가 읽은 값 */
export function getDisplayValue(item: AnalysisItem) {
  return item.editedValue?.text ?? item.sourceValue ?? ''
}

/** 제출 서류 제목과 조건은 화면에서만 조합해요. 수정 입력과 확정값은 기존 값을 사용해요. */
export function getDocumentDisplayValue(item: ReviewItem): string | undefined {
  if (item.field !== 'requiredDocuments') return undefined

  const normalized = item.editedValue?.normalizedValue ?? item.normalizedValue
  if (!normalized) return item.editedValue?.text
  const name = normalized.name
  if (typeof name !== 'string' || !name.trim()) return item.editedValue?.text

  const requiredness =
    normalized.requiredness === 'required'
      ? '필수'
      : normalized.requiredness === 'conditional'
        ? '조건부'
        : normalized.requiredness === 'optional'
          ? '선택'
          : undefined
  const alternatives = [
    normalized.alternativeSetOperator === 'any_of' && '대체 묶음 중 하나',
    normalized.alternativeSetOperator === 'all_of' && '대체 묶음 모두',
    normalized.bundleOperator === 'any_of' && '묶음 내 조건 중 하나',
    normalized.bundleOperator === 'all_of' && '묶음 내 조건 모두',
    normalized.clauseOperator === 'any_of' && '그룹 내 서류 중 하나',
    normalized.clauseOperator === 'all_of' && '그룹 내 서류 모두',
    normalized.alternativeGroupId && !normalized.alternativeSetOperator && '대체 서류',
  ]
  const condition = typeof normalized.condition === 'string' ? normalized.condition.trim() : ''
  const recency =
    typeof normalized.recencyRequirement === 'string' ? normalized.recencyRequirement.trim() : ''
  const issuedWithin = /^(\d+\s*(?:일|주|개월|년)\s*이내)\s*발급(?:받은|된)?\s*서류만\s*가능[.。]?$/.exec(
    condition,
  )?.[1]
  const sameRecency =
    recency === condition || issuedWithin?.replace(/\s+/g, '') === recency.replace(/\s+/g, '')

  const qualifiers = [requiredness, condition, sameRecency ? undefined : recency, ...alternatives]
    .filter((value): value is string => typeof value === 'string' && Boolean(value.trim()))
  const title = item.editedValue?.text ?? name.trim()
  return qualifiers.length ? `${title} · ${qualifiers.join(' · ')}` : title
}

export function getReviewDisplayValue(item: ReviewItem) {
  return getDocumentDisplayValue(item) ?? getDisplayValue(item)
}

const ITEM_STATUS_DESCRIPTION: Partial<Record<AnalysisItem['itemStatus'], string>> = {
  NOT_FOUND: '문서에서 해당 정보를 찾지 못했습니다.',
  INSUFFICIENT_EVIDENCE: '해당 정보를 확정할 수 있는 충분한 근거가 없습니다.',
  NOT_APPLICABLE: '해당 없음',
}

export function getItemStatusDescription(item: AnalysisItem) {
  return ITEM_STATUS_DESCRIPTION[item.itemStatus]
}

export function getEmptyValueText(item: AnalysisItem) {
  return getItemStatusDescription(item) ?? '표시할 값이 없어요.'
}

// AI 0.1.2의 review_reason 열거값과 확장 계약의 incomplete_coverage.
const REVIEW_REASON_TEXT = {
  ambiguous_source: '원문의 표현이 여러 뜻으로 해석될 수 있어요.',
  conflicting_source: '원문의 여러 근거가 서로 다른 내용을 안내해요.',
  missing_context: '내용을 판단하는 데 필요한 앞뒤 설명이 부족해요.',
  date_incomplete: '날짜나 시각 정보의 일부가 빠져 있어요.',
  normalization_uncertain: '원문을 정리된 값으로 바꾸는 과정에 확인이 필요해요.',
  evidence_insufficient: '정보를 확정하기에 원문 근거가 충분하지 않아요.',
  cross_document_dependency: '정확한 내용을 확인하려면 관련 문서도 살펴봐야 해요.',
  exception_complex: '예외나 조건이 복잡해 어떤 경우에 적용되는지 확인해야 해요.',
  incomplete_coverage: '문서 일부를 확인하지 못해 분석 내용에 빠진 부분이 있을 수 있어요.',
  other: '원문과 분석 결과를 함께 확인해 주세요.',
} as const

const REVIEW_REASON_FALLBACK = '원문과 분석 결과를 함께 확인해 주세요.'

export function getReviewExplanation(item: AnalysisItem): string[] {
  if (!item.reviewRequired) return []
  const note = item.reviewNote
  if (note?.trim()) return [note]

  const reasons = (item.reviewReasons ?? []).map((reason) =>
    Object.hasOwn(REVIEW_REASON_TEXT, reason)
      ? REVIEW_REASON_TEXT[reason as keyof typeof REVIEW_REASON_TEXT]
      : REVIEW_REASON_FALLBACK,
  )
  return reasons.length ? [...new Set(reasons)] : [REVIEW_REASON_FALLBACK]
}

/** 값 없이 확정하면 409 ITEM_HAS_NO_VALUE 가 나요. 먼저 값을 입력받아야 해요. */
export function needsValueBeforeConfirm(item: AnalysisItem) {
  return (
    !item.excluded &&
    item.editedValue === null &&
    (item.itemStatus === 'NOT_FOUND' ||
      item.itemStatus === 'NOT_APPLICABLE' ||
      (item.itemStatus === 'INSUFFICIENT_EVIDENCE' && !item.sourceValue?.trim()))
  )
}

/** 확인된 원문 위치만 검토 화면용으로 표시한다. */
export function getLocationParts(item: AnalysisItem): string[] {
  const location = item.sourceLocation
  if (!location) return []
  const parts: string[] = []
  if (location.page != null) parts.push(`${location.page}페이지`)
  if (location.section) {
    const sectionNumber = /^Section(\d+)$/.exec(location.section)?.[1]
    parts.push(sectionNumber == null ? location.section : `${Number(sectionNumber) + 1}절`)
  }
  if (location.tableIndex != null) parts.push(`표 ${location.tableIndex + 1}`)
  if (location.paragraphIndex != null) parts.push(`${location.paragraphIndex + 1}번째 문단`)
  if (location.cell) {
    const address = /^([A-Z]+)([1-9]\d*)$/.exec(location.cell)
    const range = /^[A-Z]+[1-9]\d*:[A-Z]+[1-9]\d*$/.test(location.cell)
    if (address) parts.push(`${address[1]}열 ${address[2]}행`)
    else parts.push(range ? `병합 셀 ${location.cell}` : `셀 ${location.cell}`)
  }
  const hint = location.locatorText?.trim().replace(/^p\.\s*(\d+)$/i, '$1페이지')
  if (hint) parts.push(location.page != null ? hint.replace(/^페이지 (상단|중단|하단)$/, '$1') : hint)
  if (location.locatorType === 'document_scope' && parts.length === 0) parts.push('문서 전체')
  if (location.locatorType === 'image_region' && location.imageRegion && !hint?.startsWith('이미지 ')) {
    parts.push('이미지 영역')
  }
  return [...new Set(parts)]
}

/** 원문에 실제로 포함된 추출값만 강조한다. */
export function getHighlights(item: AnalysisItem) {
  const value = item.sourceValue
  return value && item.evidenceQuote?.includes(value) ? [value] : []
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

/** 구조화 JSON은 서버와 브라우저의 키 순서가 달라도 같은 값이에요. */
export function isSameValue(a: unknown, b: unknown) {
  const serialize = (value: unknown) =>
    JSON.stringify(value, (_key, entry: unknown) => {
      if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) return entry
      return Object.fromEntries(
        Object.entries(entry).sort(([left], [right]) => left.localeCompare(right)),
      )
    })
  return serialize(a) === serialize(b)
}

export function countByStatus(items: AnalysisItem[]): Record<ReviewStatus, number> {
  const counts: Record<ReviewStatus, number> = {
    awaiting_confirmation: 0,
    needs_review: 0,
    reconfirm: 0,
    confirmed: 0,
    excluded: 0,
  }
  for (const item of items) counts[getReviewStatus(item)] += 1
  return counts
}

/** 항목 수정 · 확정 실패 문구 */
export function getItemErrorMessage(error: unknown, phase?: 'confirm') {
  if (error instanceof ApiError) {
    if (error.status === 401) return '로그인이 풀렸어요. 다시 로그인해 주세요.'
    if (error.code === 'ITEM_HAS_NO_VALUE')
      return '문서에서 찾지 못한 항목은 값을 입력한 뒤 확정해 주세요.'
    if (error.code === 'RESULT_NOT_READY') return '아직 분석이 끝나지 않은 문서예요.'
    if (error.status === 404) return '항목을 찾을 수 없어요. 새로고침해 주세요.'
  }
  return phase === 'confirm'
    ? '확정하지 못했어요. 다시 확정해 주세요.'
    : '저장하지 못했어요. 잠시 후 다시 시도해 주세요.'
}
