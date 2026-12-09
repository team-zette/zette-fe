/** 일정 1건 */
export interface ScheduleResponse {
  scheduleId: number
  jobId: number
  /** 원본 분석 항목 ID */
  sourceItemId: number
  type: string
  name: string
  startDate: string | null
  endDate: string | null
  deadline: string | null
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
