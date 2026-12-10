import { FAILURE_LABEL } from '@/pages/documents/documentList'
import type { AnalysisFailure, AnalysisFailureCode, AnalysisJobResponse } from '@/types/analysisJob'

/**
 * 진행 카드의 현재 상태 문구.
 * 서버는 진행률(%) 없이 '대기(QUEUED)'와 '분석 중(ANALYZING)'만 알려 줘서 글로만 보여 줘요.
 */
export function getProgressMessage(job: AnalysisJobResponse | null) {
  if (!job) return '분석 상태를 확인하고 있어요.'
  if (job.status === 'SUCCEEDED') return '분석이 끝났어요. 검토 화면으로 넘어갈게요.'
  if (job.processingStage === 'QUEUED') return '분석 차례를 기다리고 있어요.'
  if (job.processingStage === 'ANALYZING') return 'AI가 공고문에서 필요한 정보를 추출하고 있어요.'
  return '공고문을 분석하고 있어요.'
}

export function getCompletedDurationSeconds(job: AnalysisJobResponse | null) {
  if (job?.status !== 'SUCCEEDED' || !job.createdAt || !job.completedAt) return null
  const elapsed = Date.parse(job.completedAt) - Date.parse(job.createdAt)
  return Number.isFinite(elapsed) && elapsed >= 0 ? Math.floor(elapsed / 1000) : null
}

// ── 실패 화면 문구 ──────────────────────────────

const FAILURE_DESCRIPTION: Record<AnalysisFailureCode, string> = {
  INVALID_DOCUMENT:
    '암호가 걸려 있거나 지원하지 않는 형식이에요. 암호를 풀거나 PDF로 바꿔서 올려 주세요.',
  DOCUMENT_UNREADABLE: '파일을 열지 못했어요. 파일이 손상됐을 수 있어요. 다른 파일로 올려 주세요.',
  OCR_FAILED: '글자를 알아보지 못했어요. 더 선명하게 찍은 사진이나 원본 PDF로 올려 주세요.',
  ANALYSIS_FAILED: '공고를 읽다가 문제가 생겼어요. 잠시 후 다시 올려 주세요.',
  ANALYSIS_TIMED_OUT: '3분 안에 끝나지 않아 멈췄어요. 필요한 쪽만 나눠서 올려 보세요.',
}

/** 실패 사유 설명 — 모르는 코드면 서버 문구를 그대로 써요. */
export function getFailureDescription(failure: AnalysisFailure | null) {
  if (!failure) return '분석을 마치지 못했어요. 다시 올려 주세요.'
  return FAILURE_DESCRIPTION[failure.code] ?? failure.message
}

export function getFailureBadge(job: AnalysisJobResponse) {
  if (job.status === 'TIMED_OUT') return '시간 초과'
  return (job.failure && FAILURE_LABEL[job.failure.code]) || '분석 실패'
}
