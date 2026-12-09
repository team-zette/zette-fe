import type {
  ChecklistItemResponse,
  ChecklistSummaryResponse,
  ChecklistDetailResponse,
} from '@/types/checklist'

export type ChecklistGroup = 'documents' | 'todo'

export interface ChecklistItem {
  id: string
  group: ChecklistGroup
  title: string
  source: string
  done: boolean
}

/** 백엔드 체크리스트 항목을 UI 데이터로 변환 */
export function mapChecklistItem(item: ChecklistItemResponse): ChecklistItem {
  const isDocument = item.sourceType === 'REQUIRED_DOCUMENT'

  return {
    id: String(item.itemId),
    group: isDocument ? 'documents' : 'todo',
    title: item.name,
    source: isDocument ? '분석 결과 · 제출 서류' : '분석 결과 · 해야 할 일',
    done: item.completed,
  }
}

/** 체크리스트 목록 UI 데이터 */
export interface ChecklistSummary {
  id: string
  title: string
  doneCount: number
  totalCount: number
  deadline: string | null
  deadlineHasTime: boolean | null
  deadlineConfirmed: boolean | null
}

/** 체크리스트 상세 UI 데이터 */
export interface ChecklistDetail {
  id: string
  title: string
  items: ChecklistItem[]
  deadline: string | null
  deadlineHasTime: boolean | null
  deadlineConfirmed: boolean | null
  confirmedAt: string | null
}

/** 목록 조회 응답 변환 */
export function mapChecklistSummary(checklist: ChecklistSummaryResponse): ChecklistSummary {
  return {
    id: String(checklist.checklistId),
    title: checklist.title?.trim() || checklist.fileName,
    doneCount: checklist.completedCount,
    totalCount: checklist.totalCount,
    deadline: checklist.deadline,
    deadlineHasTime: checklist.deadlineHasTime,
    deadlineConfirmed: checklist.deadlineConfirmed,
  }
}

/** 상세 조회 응답 변환 */
export function mapChecklistDetail(checklist: ChecklistDetailResponse): ChecklistDetail {
  return {
    id: String(checklist.checklistId),
    title: checklist.title?.trim() || checklist.fileName,
    items: checklist.items.map(mapChecklistItem),
    deadline: checklist.deadline,
    deadlineHasTime: checklist.deadlineHasTime,
    deadlineConfirmed: checklist.deadlineConfirmed,
    confirmedAt: checklist.confirmedAt,
  }
}
