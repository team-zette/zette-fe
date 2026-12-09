/** 체크리스트 항목의 원본 분석 유형 */
export type ChecklistSourceType = 'REQUIRED_DOCUMENT' | 'REQUIRED_ACTION'

/** 체크리스트 개별 항목 */
export interface ChecklistItemResponse {
  itemId: number
  sourceItemId: number
  sourceType: ChecklistSourceType
  name: string
  completed: boolean
}

/** 체크리스트 목록의 개별 데이터 */
export interface ChecklistSummaryResponse {
  checklistId: number
  jobId: number
  title: string | null
  fileName: string
  totalCount: number
  completedCount: number
  deadline: string | null
  deadlineHasTime: boolean | null
  deadlineConfirmed: boolean | null
  createdAt: string
}

/** 체크리스트 목록 조회 응답 */
export interface ChecklistListResponse {
  items: ChecklistSummaryResponse[]
  page: number
  size: number
  totalElements: number
}

/** 체크리스트 상세 조회 응답 */
export interface ChecklistDetailResponse {
  checklistId: number
  jobId: number
  title: string | null
  fileName: string
  items: ChecklistItemResponse[]
  deadline: string | null
  deadlineHasTime: boolean | null
  deadlineConfirmed: boolean | null
  confirmedAt: string | null
  createdAt: string
}

/** 체크리스트 목록 조회 요청 파라미터 */
export interface ChecklistListParams {
  page?: number
  size?: number
}

/** 체크리스트 항목 수정 요청 */
export interface UpdateChecklistItemRequest {
  name?: string
  completed?: boolean
}
