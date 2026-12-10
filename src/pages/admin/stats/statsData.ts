import { formatDuration } from '@/lib/format'
import type {
  AdminStatsResponse,
  FailureReason,
  StatsFileType,
  StatsPeriod,
} from '@/types/adminStats'

export const PERIODS: StatsPeriod[] = [7, 30, 90]

export const FAILURE_REASON_LABEL: Record<FailureReason, string> = {
  TIMEOUT: '시간 초과 (3분)',
  OCR_FAILED: '글자 인식 실패',
  INVALID_DOCUMENT: '파일 손상 · 암호',
  OTHER: '기타',
}

export const FILE_TYPE_LABEL: Record<StatsFileType, string> = {
  PDF: 'PDF',
  IMAGE: '이미지 (JPG·PNG)',
  HWP: 'HWP',
  DOCX: 'DOCX',
}

/** 성공률(%) — 요청이 없으면 0 */
export function getSuccessRate(successCount: number, requestCount: number) {
  return requestCount === 0 ? 0 : (successCount / requestCount) * 100
}

/** 92.4 — 소수 첫째 자리 */
export function formatRate(rate: number) {
  return rate.toFixed(1)
}

/** 처리 시간: 1분 미만은 '42초', 이상은 '2:18' */
export function splitSeconds(seconds: number): { value: string; unit?: string } {
  if (seconds < 60) return { value: String(Math.round(seconds)), unit: '초' }
  return { value: formatDuration(seconds) }
}

export function formatSeconds(seconds: number) {
  const { value, unit } = splitSeconds(seconds)
  return unit ? `${value}${unit}` : value
}

// ── 목데이터 (TODO: 관리자 통계 API 연결 후 삭제) ─────────────────────

/** 시안과 같은 기간이 보이도록 마지막 날을 고정해 둬요. */
const MOCK_END_DATE = '2026-09-30'

/** 새로고침해도 같은 값이 나오도록 날짜 순번으로 만든 0–1 값 */
function noise(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

function shiftDate(iso: string, days: number) {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

const MOCK_FILE_TYPES: {
  fileType: StatsFileType
  share: number
  rate: number
  p50: number
  p95: number
}[] = [
  { fileType: 'PDF', share: 0.578, rate: 0.95, p50: 38, p95: 112 },
  { fileType: 'IMAGE', share: 0.232, rate: 0.866, p50: 55, p95: 161 },
  { fileType: 'HWP', share: 0.128, rate: 0.896, p50: 47, p95: 125 },
  { fileType: 'DOCX', share: 0.062, rate: 0.963, p50: 29, p95: 70 },
]

export function getMockStats(period: StatsPeriod): AdminStatsResponse {
  const from = shiftDate(MOCK_END_DATE, -(period - 1))
  const daily = Array.from({ length: period }, (_, index) => {
    const seed = period * 1000 + index
    const total = Math.round(14 + noise(seed) * 54)
    const failureCount = Math.round(total * noise(seed + 0.5) * 0.15)
    return {
      date: shiftDate(from, index),
      successCount: total - failureCount,
      failureCount,
    }
  })

  const requestCount = daily.reduce((sum, day) => sum + day.successCount + day.failureCount, 0)
  const successCount = daily.reduce((sum, day) => sum + day.successCount, 0)
  const failureTotal = requestCount - successCount
  const timedOutCount = Math.round(failureTotal * 0.37)

  const ocr = Math.round(failureTotal * 0.35)
  const invalid = Math.round(failureTotal * 0.155)

  return {
    from,
    to: MOCK_END_DATE,
    summary: {
      activeUserCount: Math.round(requestCount * 0.243),
      requestCount,
      successCount,
      failedCount: failureTotal - timedOutCount,
      timedOutCount,
      p50Seconds: 42,
      p95Seconds: 138,
    },
    daily,
    failureReasons: [
      { reason: 'TIMEOUT', count: timedOutCount },
      { reason: 'OCR_FAILED', count: ocr },
      { reason: 'INVALID_DOCUMENT', count: invalid },
      { reason: 'OTHER', count: Math.max(0, failureTotal - timedOutCount - ocr - invalid) },
    ],
    fileTypes: MOCK_FILE_TYPES.map(({ fileType, share, rate, p50, p95 }) => {
      const typeRequests = Math.round(requestCount * share)
      return {
        fileType,
        requestCount: typeRequests,
        successCount: Math.round(typeRequests * rate),
        p50Seconds: p50,
        p95Seconds: p95,
      }
    }),
    topTimeoutFileType: timedOutCount > 0 ? { fileType: 'IMAGE', ratio: 0.58 } : null,
  }
}
