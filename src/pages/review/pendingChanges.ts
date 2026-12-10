import { ApiError } from '@/lib/api'
import { formatDate, formatDateTime } from '@/lib/format'
import type { AnalysisItem, PendingChange, PendingScheduleValue } from '@/types/analysis'
import { getDisplayValue } from './reviewItems'

/** 변경마다 고르는 처리 방법 */
export type PendingDecision = 'apply' | 'discard'

export const TARGET_LABEL: Record<PendingChange['targetType'], string> = {
  CHECKLIST_ITEM: '체크리스트',
  SCHEDULE: '일정',
}

/** 2026-10-20 → 10.20(화), 2026-10-09T18:00:00+09:00 → 10.9(금) 18:00 */
function formatScheduleDate(value: string) {
  return value.includes('T') ? formatDateTime(value) : formatDate(value)
}

function formatScheduleWhen(value: PendingScheduleValue) {
  const { startDate, endDate, deadline } = value
  if (startDate && endDate && startDate !== endDate) {
    return `${formatScheduleDate(startDate)} – ${formatScheduleDate(endDate)}`
  }
  const single = deadline ?? startDate ?? endDate
  return single ? formatScheduleDate(single) : null
}

/** 화면에 보여 줄 한 줄: 체크리스트는 이름, 일정은 '이름 · 날짜' */
export function describeValue(change: PendingChange, which: 'before' | 'after') {
  if (change.targetType === 'CHECKLIST_ITEM') {
    return (which === 'before' ? change.before : change.after)?.name ?? ''
  }
  const value = which === 'before' ? change.before : change.after
  if (!value) return ''
  const when = formatScheduleWhen(value)
  return when ? `${value.name} · ${when}` : value.name
}

export interface ChangeView {
  /** 저장 후 체크리스트 · 일정에 남을 값 (또는 내 수정값) */
  text: string
  /** 아래 작은 안내 */
  note: string
  /** 흐리게 보여 줄지 (빠지는 값) */
  muted: boolean
}

/**
 * 고른 쪽에 따라 보여 줄 값과 안내
 * - 그대로 두기: 수정 전 값
 * - 반영 · 수정: 새 값
 * - 반영 · 삭제: 날짜를 비우고 메모만 남겨서 빠지는 경우면 내 수정값,
 *   항목을 제외해서 빠지는 경우면 지금 값을 흐리게
 */
export function getChangeView(
  change: PendingChange,
  decision: PendingDecision,
  sourceItem: AnalysisItem | undefined,
): ChangeView {
  const target = TARGET_LABEL[change.targetType]
  const before = describeValue(change, 'before')

  if (decision === 'discard') {
    return { text: before, note: `${target}에 지금 값 그대로 남아요`, muted: false }
  }
  if (change.changeType === 'UPDATE') {
    const subject = change.targetType === 'CHECKLIST_ITEM' ? '체크리스트가' : '일정이'
    return {
      text: describeValue(change, 'after'),
      note: `${subject} 이 값으로 바뀌어요`,
      muted: false,
    }
  }

  const memo = sourceItem && !sourceItem.excluded ? getDisplayValue(sourceItem) : ''
  if (memo) {
    const note =
      change.targetType === 'SCHEDULE' ? '날짜가 없어서 일정에서 빠져요' : '체크리스트에서 빠져요'
    return { text: memo, note, muted: false }
  }
  return { text: before, note: `항목을 제외해서 ${target}에서 빠져요`, muted: true }
}

export function getPendingErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 401) return '로그인이 풀렸어요. 다시 로그인해 주세요.'
    if (error.status === 404) return '문서를 찾을 수 없어요. 새로고침해 주세요.'
    if (error.status === 400) return '목록이 바뀌었어요. 다시 확인해 주세요.'
  }
  return '저장하지 못했어요. 잠시 후 다시 시도해 주세요.'
}
