/** 일정 1건 */
export interface ScheduleResponse {
  scheduleId: number
  jobId: number
  /** 원본 분석 항목 ID */
  sourceItemId: number
  type: ScheduleType
  name: string
  startDate: string | null
  endDate: string | null
  deadline: string | null
  googleCalendar: GoogleCalendarScheduleStatus
}

/** BE에 저장된 외부 이벤트 매핑과 마지막 내보내기 결과 */
export interface GoogleCalendarScheduleStatus {
  registered: boolean
  status: 'SUCCEEDED' | 'FAILED' | null
  syncedAt: string | null
}

/** 일정으로 만들지 못한 항목. reason 예: NO_FIXED_DATE (확정값에 날짜가 없음) */
export interface SkippedScheduleItemResponse {
  sourceItemId: number
  reason: string
}

/** POST /api/schedules — 200(이미 있음) · 201(새로 만듦) 같은 형식 */
export interface CreateSchedulesResponse {
  items: ScheduleResponse[]
  skippedItems: SkippedScheduleItemResponse[]
}

export type ScheduleType = 'PERIOD' | 'DEADLINE'

/** PATCH /api/schedules/{scheduleId} 요청 */
export interface UpdateScheduleRequest {
  name?: string
  deadline?: string
}

/** GET /api/schedules */
export interface ScheduleListResponse {
  items: ScheduleResponse[]
}

export type GoogleConnectionStatus =
  'CONNECTED' | 'DISCONNECTED' | 'REAUTH_REQUIRED' | 'UNAVAILABLE'

export interface GoogleCalendarConnection {
  provider: 'google'
  status: GoogleConnectionStatus
  connectedAt: string | null
  reauthRequired: boolean
}

export type GoogleCalendarExportAction = 'CREATE' | 'UPDATE'

export interface GoogleCalendarExportResponse {
  scheduleId: number
  provider: 'google'
  status: 'SUCCEEDED'
  externalEventId: string
  syncedAt: string
}
