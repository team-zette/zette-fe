export type StatsPeriod = 7 | 30 | 90

export interface AnalysisCounts {
  requestCount: number
  succeededCount: number
  failedCount: number
  timedOutCount: number
  processingCount: number
}

export interface FileTypeStats extends AnalysisCounts {
  fileType: 'PDF' | 'HWP' | 'DOCX' | 'IMAGE'
  durationMs: AnalysisDuration
}

export interface AnalysisDuration {
  p50: number | null
  p95: number | null
}

export interface AdminStatisticsResponse {
  from: string
  to: string
  timezone: string
  usage: { activeUserCount: number }
  analysis: AnalysisCounts & {
    successRate: number | null
    successRateDenominator: number
    durationMs: AnalysisDuration
    byFileType: FileTypeStats[]
    daily: { date: string; requestCount: number }[]
    failureByCode: { failureCode: string; count: number }[]
  }
  hasData: boolean
}
