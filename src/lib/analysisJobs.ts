import { api, apiUpload, type UploadOptions } from '@/lib/api'
import type {
  AnalysisItem,
  AnalysisResultResponse,
  ConfirmAnalysisItemsResponse,
  PendingChangeListResponse,
  UpdateAnalysisItemRequest,
} from '@/types/analysis'
import type {
  AnalysisJobListFilter,
  AnalysisJobListResponse,
  AnalysisJobResponse,
  CreateAnalysisJobResponse,
} from '@/types/analysisJob'

export interface FetchAnalysisJobsParams {
  filter: AnalysisJobListFilter
  /** 파일명 · 공고 제목 검색어 (100자 이하) */
  keyword?: string
  page: number
  size: number
}

/** 내 문서 목록 — GET /api/analysis-jobs */
export function fetchAnalysisJobs(
  { filter, keyword, page, size }: FetchAnalysisJobsParams,
  signal?: AbortSignal,
) {
  const query = new URLSearchParams({ filter, page: String(page), size: String(size) })
  if (keyword) query.set('keyword', keyword)
  return api<AnalysisJobListResponse>(`/api/analysis-jobs?${query}`, { signal })
}

/** 문서 업로드 · 분석 시작 — POST /api/analysis-jobs (file 1개, 최대 25MB) */
export function uploadAnalysisJob(file: File, options?: UploadOptions) {
  const body = new FormData()
  body.append('file', file)
  return apiUpload<CreateAnalysisJobResponse>('/api/analysis-jobs', body, options)
}

/** 분석 상태 — GET /api/analysis-jobs/{jobId} (실패한 작업도 200, failure 에 원인) */
export function fetchAnalysisJob(jobId: number, signal?: AbortSignal) {
  return api<AnalysisJobResponse>(`/api/analysis-jobs/${jobId}`, { signal })
}

/**
 * 문서 삭제 — DELETE /api/analysis-jobs/{jobId} (204)
 * 이 문서로 만든 체크리스트 · 일정 · 반영 대기 변경도 서버에서 함께 지워져요.
 * 분석 중이면 409 ANALYSIS_IN_PROGRESS 로 막혀요.
 */
export function deleteAnalysisJob(jobId: number) {
  return api<void>(`/api/analysis-jobs/${jobId}`, { method: 'DELETE' })
}

/** 분석 결과와 근거 — GET /api/analysis-jobs/{jobId}/result */
export function fetchAnalysisResult(jobId: number, signal?: AbortSignal) {
  return api<AnalysisResultResponse>(`/api/analysis-jobs/${jobId}/result`, { signal })
}

/** 항목 수정 · 제외 — PATCH /api/analysis-items/{itemId} (보낸 값만 바뀜) */
export function updateAnalysisItem(itemId: number, data: UpdateAnalysisItemRequest) {
  return api<AnalysisItem>(`/api/analysis-items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

/** 항목 확정 — POST /api/analysis-jobs/{jobId}/confirm (하나라도 실패하면 아무것도 확정 안 됨) */
export function confirmAnalysisItems(jobId: number, itemIds: number[]) {
  return api<ConfirmAnalysisItemsResponse>(`/api/analysis-jobs/${jobId}/confirm`, {
    method: 'POST',
    body: JSON.stringify({ itemIds }),
  })
}

/** 반영 대기 변경 조회 — GET /api/analysis-jobs/{jobId}/pending-changes (없으면 빈 배열) */
export function fetchPendingChanges(jobId: number, signal?: AbortSignal) {
  return api<PendingChangeListResponse>(`/api/analysis-jobs/${jobId}/pending-changes`, { signal })
}

/**
 * 반영 대기 변경 반영 · 무시 — POST /api/analysis-jobs/{jobId}/pending-changes/resolve
 * 한 번에 처리하고 하나라도 실패하면 모두 취소돼요. 응답은 처리 후 남은 변경 목록이에요.
 */
export function resolvePendingChanges(
  jobId: number,
  applyChangeIds: number[],
  discardChangeIds: number[],
) {
  return api<PendingChangeListResponse>(`/api/analysis-jobs/${jobId}/pending-changes/resolve`, {
    method: 'POST',
    body: JSON.stringify({ applyChangeIds, discardChangeIds }),
  })
}
