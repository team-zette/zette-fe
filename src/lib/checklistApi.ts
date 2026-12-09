import { api } from '@/lib/api'
import type {
  ChecklistDetailResponse,
  ChecklistItemResponse,
  ChecklistListParams,
  ChecklistListResponse,
  UpdateChecklistItemRequest,
} from '@/types/checklist'

/** 체크리스트 목록 조회 */
export function getChecklists(params: ChecklistListParams = {}): Promise<ChecklistListResponse> {
  const query = new URLSearchParams({
    page: String(params.page ?? 0),
    size: String(params.size ?? 20),
  })

  return api<ChecklistListResponse>(`/api/checklists?${query.toString()}`)
}

/** 확정한 서류 · 할 일 항목으로 체크리스트 생성. 이미 있으면 기존 체크리스트를 돌려줘요. */
export function createChecklist(jobId: number): Promise<ChecklistDetailResponse> {
  return api<ChecklistDetailResponse>('/api/checklists', {
    method: 'POST',
    body: JSON.stringify({ jobId }),
  })
}

/** 체크리스트 상세 조회 */
export function getChecklist(checklistId: number): Promise<ChecklistDetailResponse> {
  return api<ChecklistDetailResponse>(`/api/checklists/${checklistId}`)
}

/** 체크리스트 항목명 및 완료 상태 변경 */
export function updateChecklistItem(
  itemId: number,
  data: UpdateChecklistItemRequest,
): Promise<ChecklistItemResponse> {
  return api<ChecklistItemResponse>(`/api/checklist-items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

/** 체크리스트 항목 삭제 */
export function deleteChecklistItem(itemId: number): Promise<void> {
  return api<void>(`/api/checklist-items/${itemId}`, {
    method: 'DELETE',
  })
}
