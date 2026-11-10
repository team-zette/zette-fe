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

// TODO: 분석 상태 API 연결 후 설명(detail)을 서버 값으로 교체
export const ANALYSIS_STEPS: AnalysisStep[] = [
  { label: '파일 확인', heading: '파일을 확인하는 중이에요', detail: 'PDF · 4쪽' },
  { label: '글자·표 읽기', heading: '글자와 표를 읽는 중이에요', detail: '표 2개 인식' },
  { label: '원문 위치 표시', heading: '원문 위치를 표시하는 중이에요', detail: '문단 38개' },
  {
    label: '항목 정리',
    heading: '항목을 정리하는 중이에요',
    detail: '신청 대상 · 기간 · 최종 마감일 완료 · 제출 서류 찾는 중',
  },
  { label: '검토할 준비', heading: '검토할 준비를 하는 중이에요' },
]

export function getStepStatus(index: number, activeIndex: number): StepStatus {
  if (index < activeIndex) return 'done'
  if (index === activeIndex) return 'active'
  return 'pending'
}
