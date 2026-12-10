import { api } from '@/lib/api'
import type {
  CreateSchedulesResponse,
  GoogleCalendarConnection,
  GoogleCalendarExportAction,
  GoogleCalendarExportResponse,
  ScheduleListResponse,
  ScheduleResponse,
  UpdateScheduleRequest,
} from '@/types/schedule'

/** 확정한 항목으로 일정 생성. 이미 만들었으면 기존 일정을 돌려줘요. */
export function createSchedules(jobId: number): Promise<CreateSchedulesResponse> {
  return api<CreateSchedulesResponse>('/api/schedules', {
    method: 'POST',
    body: JSON.stringify({ jobId }),
  })
}

// ───────── Swagger에 있는 일정 API ─────────

/** 내 일정 전체 조회 (월 필터는 화면에서 처리) */
export function getSchedules(signal?: AbortSignal): Promise<ScheduleListResponse> {
  return api<ScheduleListResponse>('/api/schedules', { signal })
}

/** 일정 수정 */
export function updateSchedule(
  scheduleId: number,
  data: UpdateScheduleRequest,
): Promise<ScheduleResponse> {
  return api<ScheduleResponse>(`/api/schedules/${scheduleId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

/** 일정 삭제 */
export function deleteSchedule(scheduleId: number): Promise<void> {
  return api<void>(`/api/schedules/${scheduleId}`, { method: 'DELETE' })
}

const googleCalendarPath = '/api/integrations/google-calendar'

export function getGoogleCalendarConnection(
  signal?: AbortSignal,
): Promise<GoogleCalendarConnection> {
  return api<GoogleCalendarConnection>(googleCalendarPath, { signal })
}

export function authorizeGoogleCalendar(): void {
  const baseUrl = import.meta.env.VITE_API_BASE_URL ?? ''
  window.location.assign(`${baseUrl}${googleCalendarPath}/authorize`)
}

export function disconnectGoogleCalendar(): Promise<void> {
  return api<void>(googleCalendarPath, { method: 'DELETE' })
}

export function exportGoogleCalendar(
  scheduleId: number,
  action: GoogleCalendarExportAction,
): Promise<GoogleCalendarExportResponse> {
  return api<GoogleCalendarExportResponse>(`/api/schedules/${scheduleId}/exports/google-calendar`, {
    method: 'POST',
    body: JSON.stringify({ action }),
  })
}
