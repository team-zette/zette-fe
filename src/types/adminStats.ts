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
}

export interface AdminStatisticsResponse {
  from: string
  to: string
  timezone: string
  usage: { activeUserCount: number }
  analysis: AnalysisCounts & {
    successRate: number | null
    successRateDenominator: number
    durationMs: { p50: number | null; p95: number | null }
    byFileType: FileTypeStats[]
  }
  hasData: boolean
}
