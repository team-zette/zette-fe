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

/** 분석 시간 한도. 넘으면 서버가 자동으로 멈춰요. */
export const MAX_ANALYSIS_SECONDS = 180

/**
 * 서버가 알려 주는 단계는 '대기(QUEUED)'와 '분석 중(ANALYZING)' 뿐이라
 * 그 사이 세부 진행률은 보여 주지 않아요.
 */
export const ANALYSIS_STEPS: AnalysisStep[] = [
  { label: '파일 올리기', heading: '파일을 받았어요' },
  {
    label: '순서 기다리기',
    heading: '순서를 기다리고 있어요',
    detail: '앞 문서가 끝나면 바로 읽기 시작해요',
  },
  {
    label: '공고 읽기',
    heading: '공고를 읽고 있어요',
    detail: '글자와 표를 읽고 신청 조건 · 기간 · 서류를 정리해요',
  },
  { label: '검토할 준비', heading: '분석이 끝났어요' },
]

/** 지금 진행 중인 단계 순서. 단계 수와 같으면 모두 끝난 상태 */
export function getActiveStepIndex(job: AnalysisJobResponse | null) {
  if (!job) return 1
  if (job.status === 'SUCCEEDED') return ANALYSIS_STEPS.length
  return job.processingStage === 'QUEUED' ? 1 : 2
}

export function getStepStatus(index: number, activeIndex: number): StepStatus {
  if (index < activeIndex) return 'done'
  if (index === activeIndex) return 'active'
  return 'pending'
}

/** 진행 막대가 끝나기 전까지 멈춰 있는 최대값(%) — 100%는 실제로 끝났을 때만 */
const ESTIMATE_CEILING = 90
/** 진행 막대가 차오르는 속도. 작을수록 빨라요. (10초 ≈ 35%, 30초 ≈ 70%, 1분 ≈ 86%) */
const ESTIMATE_TIME_CONSTANT_SECONDS = 25

/**
 * 서버가 진행률을 주지 않아서 지난 시간으로 어림한 진행률(%).
 * 처음엔 빨리 차고 점점 느려지며 90%를 넘지 않아요. 끝나면 화면에서 100%로 채워요.
 */
export function getEstimatedProgress(elapsedSeconds: number) {
  return ESTIMATE_CEILING * (1 - Math.exp(-elapsedSeconds / ESTIMATE_TIME_CONSTANT_SECONDS))
}

/** 접수 후 지난 시간(초). 서버와 시계가 조금 달라도 음수가 되지 않게 해요. */
export function getElapsedSeconds(createdAt: string, now: number) {
  return Math.max(0, Math.floor((now - new Date(createdAt).getTime()) / 1000))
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
  if (job.failure) return FAILURE_LABEL[job.failure.code] ?? '분석 실패'
  return job.status === 'TIMED_OUT' ? '시간 초과' : '분석 실패'
}
