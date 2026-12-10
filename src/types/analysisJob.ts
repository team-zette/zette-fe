/**
 * 분석 작업 API 형식 — 백엔드(zette-be) OpenAPI(/v3/api-docs) 기준이에요.
 * 백엔드 명세가 바뀌면 이 파일도 같이 고쳐 주세요.
 */

export type AnalysisJobStatus = 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'TIMED_OUT'

export type AnalysisFailureCode =
  | 'INVALID_DOCUMENT'
  | 'DOCUMENT_UNREADABLE'
  | 'OCR_FAILED'
  | 'ANALYSIS_FAILED'
  | 'ANALYSIS_TIMED_OUT'

/** 분석 중(PROCESSING)일 때의 단계. 분석 중이 아니면 null */
export type AnalysisProcessingStage = 'QUEUED' | 'ANALYZING'

/** 다시 올릴 때 안내: 다른 파일로 / 같은 파일 다시 */
export type ReuploadGuide = 'USE_DIFFERENT_FILE' | 'RETRY_SAME_FILE'

export interface AnalysisFailure {
  code: AnalysisFailureCode
  /** 서버 안내 문구 (예: 문서 분석에 실패했습니다.) */
  message: string
  reuploadGuide: ReuploadGuide
}

/** GET /api/analysis-jobs/{jobId} — 실패한 작업도 200 으로 와요. */
export interface AnalysisJobResponse {
  jobId: number
  status: AnalysisJobStatus
  /** QUEUED: 순서 기다리는 중, ANALYZING: 분석 중. PROCESSING 이 아니면 null */
  processingStage: AnalysisProcessingStage | null
  fileName: string
  /** AI가 찾은 공고 제목. 못 찾았거나 분석 전이면 null */
  title: string | null
  createdAt: string
  /** 처리 중이면 null */
  completedAt: string | null
  /** 실패 · 시간초과가 아니면 null */
  failure: AnalysisFailure | null
}

/** POST /api/analysis-jobs 202 응답 */
export interface CreateAnalysisJobResponse {
  jobId: number
  status: AnalysisJobStatus
  fileName: string
  createdAt: string
}

/** GET /api/analysis-jobs 의 filter 쿼리 */
export type AnalysisJobListFilter = 'ALL' | 'PROCESSING' | 'FAILED' | 'UNCONFIRMED' | 'CONFIRMED'

export interface AnalysisJobListItem {
  jobId: number
  fileName: string
  /** AI가 찾은 공고 제목. 못 찾았거나 분석 전이면 null */
  title: string | null
  status: AnalysisJobStatus
  /** PROCESSING 일 때만 값이 있어요. */
  processingStage: AnalysisProcessingStage | null
  createdAt: string
  /** 처리 중이면 null */
  completedAt: string | null
  /** 실패 · 시간 초과가 아니면 null */
  failureCode: AnalysisFailureCode | null
  /** 제외하지 않은 항목 수 (confirmedCount + unconfirmedCount) */
  itemCount: number
  confirmedCount: number
  /** 확정 전 항목 수 (재확정 필요 포함) */
  unconfirmedCount: number
  excludedCount: number
  /** 체크리스트 전체 항목 수 (완료 포함). 체크리스트가 없으면 0 */
  todoCount: number
  todoDoneCount: number
  scheduleCount: number
  /** 날짜만 있으면 2026-10-20, 시각까지 있으면 2026-10-09T18:00:00+09:00 */
  deadline: string | null
  deadlineHasTime: boolean | null
  /** 일정으로 만든 마감이면 true, AI가 찾은 최종 마감 값이면 false */
  deadlineConfirmed: boolean | null
}

/** 검색어에 맞는 문서의 상태별 개수 (상태 필터와 관계없이 셈) */
export interface AnalysisJobListCounts {
  all: number
  processing: number
  failed: number
  unconfirmed: number
  confirmed: number
}

export interface AnalysisJobListResponse {
  items: AnalysisJobListItem[]
  page: number
  size: number
  /** 필터 · 검색에 맞는 문서 수 */
  totalElements: number
  counts: AnalysisJobListCounts
}
