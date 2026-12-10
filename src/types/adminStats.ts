/**
 * ⚠️ 가정한 형식 — 관리자 통계 API 가 아직 없어서 화면 기준으로 정했어요.
 * API 가 나오면 실제 응답에 맞춰 고쳐 주세요.
 */

/** 조회 기간(일) */
export type StatsPeriod = 7 | 30 | 90

export interface AdminStatsSummary {
  /** 기간 중 로그인한 이용자 수 */
  activeUserCount: number
  requestCount: number
  successCount: number
  failedCount: number
  timedOutCount: number
  /** 요청부터 결과 준비까지 걸린 시간(초) */
  p50Seconds: number
  p95Seconds: number
}

/** 하루치 분석 요청 수 */
export interface DailyAnalysisCount {
  /** 2026-09-01 */
  date: string
  successCount: number
  /** 실패 + 시간초과 */
  failureCount: number
}

export type FailureReason = 'TIMEOUT' | 'OCR_FAILED' | 'INVALID_DOCUMENT' | 'OTHER'

export interface FailureReasonCount {
  reason: FailureReason
  count: number
}

export type StatsFileType = 'PDF' | 'IMAGE' | 'HWP' | 'DOCX'

export interface FileTypeStats {
  fileType: StatsFileType
  requestCount: number
  successCount: number
  p50Seconds: number
  p95Seconds: number
}

export interface AdminStatsResponse {
  /** 기간 시작일 · 마지막 날 (2026-09-01) */
  from: string
  to: string
  summary: AdminStatsSummary
  daily: DailyAnalysisCount[]
  failureReasons: FailureReasonCount[]
  fileTypes: FileTypeStats[]
  /** 시간 초과가 가장 많은 파일 형식과 그 비율(0–1). 시간 초과가 없으면 null */
  topTimeoutFileType: { fileType: StatsFileType; ratio: number } | null
}
