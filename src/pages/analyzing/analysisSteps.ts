import { FAILURE_LABEL } from '@/pages/documents/documentList'
import type { AnalysisFailure, AnalysisFailureCode, AnalysisJobResponse } from '@/types/analysisJob'

export type StepStatus = 'done' | 'active' | 'pending'

export interface AnalysisStep {
  label: string
  /** 진행 중일 때 위쪽 제목 */
  heading: string
  /** 진행 중·완료일 때 이름 아래 작은 설명 */
  detail?: string
}

/**
 * 서버가 알려 주는 단계는 '대기(QUEUED)'와 '분석 중(ANALYZING)' 뿐이라
 * 그 사이 세부 진행률은 보여 주지 않아요.
 */
export const ANALYSIS_STEPS: AnalysisStep[] = [
  { label: '파일 올리기', heading: '파일을 받았어요' },
  {
    label: '순서 기다리기',
    heading: '순서를 기다리고 있어요',
    detail: '서버에서 분석을 시작할 차례를 기다리고 있어요.',
  },
  {
    label: '문서 분석',
    heading: '문서를 분석하고 있어요',
  },
  { label: '검토할 준비', heading: '분석이 끝났어요' },
]

/** 지금 진행 중인 단계 순서. 단계 수와 같으면 모두 끝난 상태 */
export function getActiveStepIndex(job: AnalysisJobResponse | null) {
  if (!job) return -1
  if (job.status === 'SUCCEEDED') return ANALYSIS_STEPS.length
  if (job.processingStage === 'QUEUED') return 1
  if (job.processingStage === 'ANALYZING') return 2
  return -1
}

export function getStepStatus(index: number, activeIndex: number): StepStatus {
  if (index < activeIndex) return 'done'
  if (index === activeIndex) return 'active'
  return 'pending'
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
