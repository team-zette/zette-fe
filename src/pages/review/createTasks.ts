import { ApiError } from '@/lib/api'
import { createChecklist } from '@/lib/checklistApi'
import { createSchedules } from '@/lib/scheduleApi'

export interface CreateTasksResult {
  /** 확정한 서류 · 할 일이 없으면 null */
  checklistId: number | null
  /** 확정한 날짜 항목이 없으면 null */
  scheduleCount: number | null
  /** 날짜가 정해지지 않아 일정으로 못 만든 항목 수 */
  skippedScheduleCount: number
}

/** 409 는 "만들 확정 항목이 없음" — 실패가 아니라 빈 결과로 봐요. */
function isNothingToCreate(reason: unknown) {
  return reason instanceof ApiError && reason.status === 409
}

/**
 * 확정한 항목으로 체크리스트 · 일정을 같이 만들어요.
 * 둘 다 이미 있으면 기존 것을 돌려주니 여러 번 눌러도 괜찮아요.
 */
export async function createTasks(jobId: number): Promise<CreateTasksResult> {
  const [checklist, schedules] = await Promise.allSettled([
    createChecklist(jobId),
    createSchedules(jobId),
  ])

  for (const settled of [checklist, schedules]) {
    if (settled.status === 'rejected' && !isNothingToCreate(settled.reason)) throw settled.reason
  }

  return {
    checklistId: checklist.status === 'fulfilled' ? checklist.value.checklistId : null,
    scheduleCount: schedules.status === 'fulfilled' ? schedules.value.items.length : null,
    skippedScheduleCount:
      schedules.status === 'fulfilled' ? schedules.value.skippedItems.length : 0,
  }
}

export function getCreateTasksErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 401) {
    return '로그인이 풀렸어요. 다시 로그인해 주세요.'
  }
  return '할 일·일정을 만들지 못했어요. 잠시 후 다시 시도해 주세요.'
}
