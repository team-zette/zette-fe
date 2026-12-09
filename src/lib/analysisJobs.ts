import { api, apiUpload, type UploadOptions } from '@/lib/api'
import type {
  AnalysisJobListFilter,
  AnalysisJobListResponse,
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
