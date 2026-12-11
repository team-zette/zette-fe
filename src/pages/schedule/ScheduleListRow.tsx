import { Check, Pencil, Trash2 } from 'lucide-react'
import { Badge, Button, GoogleButton } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatFullDate, formatTime } from '@/lib/format'
import { parseKey, WEEKDAYS } from './scheduleLayout'
import { isPeriod, scheduleSubtitle, scheduleTypeLabel, shortDate, type ScheduleEvent } from './scheduleMapper'

interface Props {
  event: ScheduleEvent
  googleCanExport: boolean
  showSync: boolean
  onAddToGoogle: (id: number) => void
  onEdit?: (id: number) => void
  onDelete?: (id: number) => void
}

const actionClass =
  'grid size-6 shrink-0 place-items-center rounded-sm text-ink-2 enabled:hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

export function ScheduleListRow({
  event,
  googleCanExport,
  showSync,
  onAddToGoogle,
  onEdit,
  onDelete,
}: Props) {
  const start = parseKey(event.start)
  const end = event.end && event.end !== event.start ? parseKey(event.end) : null
  const weekday = WEEKDAYS[start.getDay()]
  const endLabel =
    end &&
    (end.getMonth() === start.getMonth() ? end.getDate() : `${end.getMonth() + 1}.${end.getDate()}`)
  const registration = event.googleCalendar
  const syncedAt = registration?.syncedAt
  const hasSyncTime = syncedAt && Number.isFinite(Date.parse(syncedAt))

  return (
    <li className="flex items-start gap-3 border-b border-line py-3 last:border-b-0">
      <div className="flex w-12 shrink-0 flex-col items-center gap-0.5 text-center">
        <b
          className={cn('type-heading-20 font-normal', event.emphasis ? 'text-brand' : 'text-ink')}
        >
          {start.getDate()}
        </b>
        <small className="type-caption text-ink-2">
          {end ? `${weekday}~${endLabel} ${WEEKDAYS[end.getDay()]}` : weekday}
        </small>
      </div>

      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <div className="flex min-w-0 flex-col gap-1 self-stretch">
          <div className="flex min-w-0 flex-wrap items-start gap-x-2 gap-y-1">
            <strong className="min-w-0 type-body-14 font-normal wrap-anywhere">
              {event.sourceTitle ?? event.title}
            </strong>
            <Badge tone={isPeriod(event) ? 'confirmed' : 'excluded'} className="shrink-0">
              {scheduleTypeLabel(event)}
            </Badge>
          </div>
          <small className="type-caption wrap-anywhere text-ink-2">
            {isPeriod(event)
              ? scheduleSubtitle(event)
              : [shortDate(event.start), event.endTime, event.note].filter(Boolean).join(' · ')}
          </small>
          {event.sourceTitle && event.title !== event.sourceTitle && (
            <details className="min-w-0 type-caption text-ink-2">
              <summary className="cursor-pointer">저장된 일정 제목</summary>
              <p className="mt-1 wrap-anywhere">{event.title}</p>
            </details>
          )}
        </div>

        {/* 연결됐을 때만 보여요. 아직 안 넣은 일정은 배지 없이 '추가' 버튼만 둬요. */}
        {showSync && registration && (
          <div className="flex max-w-full flex-wrap items-center gap-1.5">
            {registration.registered && (
              <Badge tone="confirmed" className="min-h-6">
                <Check size={12} aria-hidden />
                등록됨
              </Badge>
            )}
            {registration.status === 'FAILED' && <Badge tone="failed">마지막 반영 실패</Badge>}
            {registration.registered && registration.status === 'SUCCEEDED' && (
              <Badge tone="excluded">마지막 반영 성공</Badge>
            )}
            {googleCanExport &&
              (registration.registered ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="max-w-full rounded-full"
                  onClick={() => onAddToGoogle(event.id)}
                >
                  <span className="min-w-0 type-caption wrap-anywhere whitespace-normal">
                    변경 반영
                  </span>
                </Button>
              ) : (
                <GoogleButton size="sm" onClick={() => onAddToGoogle(event.id)}>
                  Google Calendar에 추가
                </GoogleButton>
              ))}
          </div>
        )}
        {showSync && hasSyncTime && (
          <small className="type-caption text-ink-2">
            마지막 반영{' '}
            <time dateTime={syncedAt}>
              {formatFullDate(syncedAt)} {formatTime(syncedAt)}
            </time>
          </small>
        )}
      </div>

      <div className="flex w-17 shrink-0 items-start gap-1">
        <button
          type="button"
          className={cn(actionClass, 'enabled:hover:text-ink')}
          aria-label={`${event.title} 수정`}
          disabled={!onEdit}
          onClick={() => onEdit?.(event.id)}
        >
          <Pencil size={16} aria-hidden />
        </button>
        <button
          type="button"
          className={cn(actionClass, 'enabled:hover:text-error')}
          aria-label={`${event.title} 삭제`}
          disabled={!onDelete}
          onClick={() => onDelete?.(event.id)}
        >
          <Trash2 size={16} aria-hidden />
        </button>
      </div>
    </li>
  )
}
