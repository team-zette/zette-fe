import { api } from '@/lib/api'
import type { CreateSchedulesResponse } from '@/types/schedule'

/** 확정한 항목으로 일정 생성. 이미 만들었으면 기존 일정을 돌려줘요. */
export function createSchedules(jobId: number): Promise<CreateSchedulesResponse> {
  return api<CreateSchedulesResponse>('/api/schedules', {
    method: 'POST',
    body: JSON.stringify({ jobId }),
  })
}
