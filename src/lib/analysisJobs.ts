import { api, apiUpload, type UploadOptions } from '@/lib/api'
import type {
  AnalysisItem,
  AnalysisResultResponse,
  ConfirmAnalysisItemsResponse,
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
