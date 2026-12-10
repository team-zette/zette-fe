/**
 * 분석 결과 · 검토 API 형식 (zette-be `/v3/api-docs` 기준)
 * JSON 값은 백엔드가 camelCase 키로 바꿔서 내려줘요.
 */

/** 결과 필드 6개 — 응답의 `fields` 키와 같아요. */
export type AnalysisFieldKey =
  | 'eligibilityConditions' // 신청 조건
  | 'periods' // 기간
  | 'finalDeadlines' // 최종 마감일
  | 'requiredDocuments' // 제출 서류
  | 'applicationMethods' // 신청 방법
  | 'requiredActions' // 해야 할 일

/** AI 추출 상태 */
export type AnalysisItemStatus =
  'PRESENT' | 'NOT_FOUND' | 'INSUFFICIENT_EVIDENCE' | 'NOT_APPLICABLE'

/** 확정 상태. 확정 후 값을 바꾸면 NEEDS_RECONFIRM 이 돼요. */
export type ConfirmationStatus = 'DRAFT' | 'CONFIRMED' | 'NEEDS_RECONFIRM'

/** 원문 위치. 원본 파일은 지우므로 위치 정보만 남아요. */
export interface SourceLocation {
  locatorType?: string | null
  page?: number | null
  section?: string | null
  /** 0부터 */
  paragraphIndex?: number | null
  /** 0부터 */
  tableIndex?: number | null
  cell?: string | null
  imageRegion?: unknown
  locatorText?: string | null
  locationNote?: string | null
}

/**
 * 필드별 구조화 값. 필드마다 모양이 달라요.
 * 날짜 필드(기간 · 최종 마감일)는 { dateType, startIso, endIso, ... } 이고 일정은 이 값으로 만들어져요.
 */
export type NormalizedValue = Record<string, unknown>

/** 수정값 · 확정값 */
export interface AnalysisItemValue {
  text: string
  normalizedValue: NormalizedValue | null
}

export interface AnalysisItem {
  itemId: number
  itemStatus: AnalysisItemStatus
  /** AI가 원문에서 읽은 값 */
  sourceValue: string | null
  normalizedValue: NormalizedValue | null
  /** 원문 근거 문장 */
  evidenceQuote: string | null
  sourceLocation: SourceLocation | null
  reviewRequired: boolean
  /** AI 검토 사유 코드 (예: date_incomplete) */
  reviewReasons: string[]
  reviewNote: string | null
  /** 사용자 수정값. 없으면 sourceValue 를 써요. */
  editedValue: AnalysisItemValue | null
  excluded: boolean
  confirmationStatus: ConfirmationStatus
  /** 마지막으로 확정한 값. "제외로 확정"했거나 확정한 적 없으면 null */
  confirmedValue: AnalysisItemValue | null
  confirmedAt: string | null
}

export interface AnalysisDocumentStatistics {
  pageCount: number | null
  tableCount: number | null
  paragraphCount: number | null
  ocrPageCount: number | null
}

/** GET /api/analysis-jobs/{jobId}/result */
export interface AnalysisResultResponse {
  jobId: number
  fileName: string
  /** AI가 찾지 못했으면 null → 파일명으로 대신 표시 */
  title: string | null
  completedAt: string
  documentStatistics: AnalysisDocumentStatistics | null
  fields: Record<AnalysisFieldKey, AnalysisItem[]>
}

/** PATCH /api/analysis-items/{itemId} — 보낸 값만 바뀌어요. */
export interface UpdateAnalysisItemRequest {
  /** null 이면 수정 취소 */
  editedValue?: AnalysisItemValue | null
  excluded?: boolean
}

/** POST /api/analysis-jobs/{jobId}/confirm */
export interface ConfirmAnalysisItemsResponse {
  confirmedItemIds: number[]
  /** 이 문서의 처리 전 반영 대기 변경 수 (이번 확정으로 생긴 것 포함) */
  pendingChangeCount: number
}

/** 체크리스트 항목의 반영 대기 값 */
export interface PendingChecklistValue {
  name: string
}

/** 일정의 반영 대기 값. 날짜는 2026-10-20 또는 2026-10-09T18:00:00+09:00 */
export interface PendingScheduleValue {
  type: string
  name: string
  startDate: string | null
  endDate: string | null
  deadline: string | null
}

interface PendingChangeBase {
  changeId: number
  /** 변경을 일으킨 분석 항목 ID */
  sourceItemId: number
  /** 대상 체크리스트 항목 ID 또는 일정 ID */
  targetId: number
  changeType: 'UPDATE' | 'DELETE'
}

/**
 * 반영 대기 변경 — 체크리스트 · 일정을 만든 뒤 항목을 다시 확정하면 생겨요.
 * after 는 이름 · 날짜 중 실제로 바뀐 부분만 반영돼 있고, 삭제(DELETE)면 null 이에요.
 */
export type PendingChange =
  | (PendingChangeBase & {
      targetType: 'CHECKLIST_ITEM'
      before: PendingChecklistValue
      after: PendingChecklistValue | null
    })
  | (PendingChangeBase & {
      targetType: 'SCHEDULE'
      before: PendingScheduleValue
      after: PendingScheduleValue | null
    })

/** GET · POST(resolve) /api/analysis-jobs/{jobId}/pending-changes — 변경 ID 오름차순 */
export interface PendingChangeListResponse {
  items: PendingChange[]
}
