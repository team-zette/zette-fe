import type { BadgeTone } from '@/components/ui'
import type {
  AnalysisFailureCode,
  AnalysisJobListCounts,
  AnalysisJobListFilter,
  AnalysisJobListItem,
} from '@/types/analysisJob'

export const PAGE_SIZE = 20

/** 화면에서 보여 주는 문서 상태 */
export type DocumentState = 'processing' | 'failed' | 'unconfirmed' | 'confirmed'

export function getDocumentState(item: AnalysisJobListItem): DocumentState {
  if (item.status === 'PROCESSING') return 'processing'
  if (item.status === 'FAILED' || item.status === 'TIMED_OUT') return 'failed'
  return item.unconfirmedCount > 0 ? 'unconfirmed' : 'confirmed'
}

export const FILTERS: {
  value: AnalysisJobListFilter
  label: string
  countKey: keyof AnalysisJobListCounts
}[] = [
  { value: 'ALL', label: '전체', countKey: 'all' },
  { value: 'UNCONFIRMED', label: '확정 전', countKey: 'unconfirmed' },
  { value: 'CONFIRMED', label: '확정됨', countKey: 'confirmed' },
  { value: 'PROCESSING', label: '분석 중', countKey: 'processing' },
  { value: 'FAILED', label: '분석 실패', countKey: 'failed' },
]

/** 실패 사유 짧은 이름 — 백엔드 failure.message 를 짧게 줄였어요. (디자인 확정 필요) */
export const FAILURE_LABEL: Record<AnalysisFailureCode, string> = {
  INVALID_DOCUMENT: '열 수 없는 파일',
  DOCUMENT_UNREADABLE: '파일 읽기 실패',
  OCR_FAILED: '글자 인식 실패',
  ANALYSIS_FAILED: '분석 오류',
  ANALYSIS_TIMED_OUT: '시간 초과',
}

export const STATE_TONE: Record<DocumentState, BadgeTone> = {
  processing: 'excluded',
  failed: 'failed',
  unconfirmed: 'review',
  confirmed: 'confirmed',
}

/** 이 날 수 이하로 남으면 D-day를 빨간색으로 보여 줘요. (시안: D-9 빨강, D-16 초록 — 기준 확정 필요) */
export const URGENT_DAYS = 9

/** 표 머리줄과 행이 같이 쓰는 열 배치 */
export const TABLE_GRID =
  'grid grid-cols-[minmax(0,1fr)_11rem_7.5rem_11rem_2.25rem] items-center gap-4'

function splitExtension(fileName: string) {
  const dot = fileName.lastIndexOf('.')
  if (dot <= 0) return { name: fileName, extension: '' }
  return { name: fileName.slice(0, dot), extension: fileName.slice(dot + 1) }
}

/** 공고 제목, 없으면 확장자를 뗀 파일명 */
export function getDisplayTitle(item: Pick<AnalysisJobListItem, 'title' | 'fileName'>) {
  return item.title ?? splitExtension(item.fileName).name
}

export function getFileType(fileName: string) {
  return splitExtension(fileName).extension.toUpperCase()
}

export function getBadgeText(item: AnalysisJobListItem) {
  switch (getDocumentState(item)) {
    case 'processing':
      return item.processingStage === 'QUEUED' ? '대기 중' : '분석 중'
    case 'failed':
      return item.failureCode ? `분석 실패 · ${FAILURE_LABEL[item.failureCode]}` : '분석 실패'
    case 'unconfirmed':
      return `남은 항목 ${item.unconfirmedCount}`
    case 'confirmed':
      return '확정됨'
  }
}

/** 행을 누르면 가는 곳 */
export function getDocumentLink(item: AnalysisJobListItem) {
  switch (getDocumentState(item)) {
    case 'processing':
      return `/upload/${item.jobId}/analyzing`
    case 'failed':
      // 검토할 결과가 없어서 다시 올리는 화면으로 보내요.
      return '/upload'
    default:
      return `/documents/${item.jobId}/review`
  }
}

/** 할 일 6 · 할 일 2/6 남음 · 할 일 완료 */
function getTodoText({ todoCount, todoDoneCount }: AnalysisJobListItem) {
  if (todoCount === 0) return null
  if (todoDoneCount === 0) return `할 일 ${todoCount}`
  if (todoDoneCount >= todoCount) return '할 일 완료'
  return `할 일 ${todoCount - todoDoneCount}/${todoCount} 남음`
}

/** 문서 이름 아래 요약 줄 */
export function getSummaryText(item: AnalysisJobListItem) {
  const state = getDocumentState(item)
  if (state === 'processing') return '분석하고 있어요'
  if (state === 'failed') return '다시 올리면 분석할 수 있어요'

  const parts = [`항목 ${item.itemCount}개`]
  if (state === 'unconfirmed') {
    parts.push(`확정 ${item.confirmedCount}`)
    if (item.excludedCount > 0) parts.push(`제외 ${item.excludedCount}`)
  } else {
    const todoText = getTodoText(item)
    if (todoText) parts.push(todoText)
    if (item.scheduleCount > 0) parts.push(`일정 ${item.scheduleCount}`)
  }
  return parts.join(' · ')
}
