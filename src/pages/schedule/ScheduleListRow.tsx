import { Check, Pencil, Trash2 } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { parseKey, WEEKDAYS } from './scheduleLayout'
import { scheduleSubtitle, type ScheduleEvent } from './scheduleMapper'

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
          <strong className="type-body-14 font-normal wrap-anywhere">{event.title}</strong>
          <small className="type-caption wrap-anywhere text-ink-2">{scheduleSubtitle(event)}</small>
        </div>

        {showSync && event.sync === 'synced' && (
          <div className="flex max-w-full flex-wrap items-center gap-1.5">
            <Badge tone="confirmed" className="min-h-6 bg-brand/15 text-brand">
              <Check size={12} aria-hidden />
              추가됨
            </Badge>
            {googleCanExport && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => onAddToGoogle(event.id)}
              >
                <span className="type-caption">변경 반영</span>
              </Button>
            )}
          </div>
        )}
        {showSync && event.sync !== 'synced' && (
          <div
            className={cn(
              'flex max-w-full flex-wrap items-start gap-1.5',
              event.sync === 'unknown' && 'flex-col',
            )}
          >
            <Badge
              tone={event.sync === 'failed' ? 'failed' : 'excluded'}
              className={cn('min-h-6 max-w-full', event.sync === 'unknown' && 'bg-surface-soft')}
            >
              {event.sync === 'failed'
                ? '반영 실패'
                : event.sync === 'outdated'
                  ? '변경 반영 필요'
                  : '등록 이력 미확인'}
            </Badge>
            {googleCanExport && (
              <Button
                variant="outline"
                size="sm"
                className="max-w-full rounded-full"
                onClick={() => onAddToGoogle(event.id)}
              >
                <span className="min-w-0 type-caption wrap-anywhere whitespace-normal">
                  {event.sync === 'failed'
                    ? '다시 시도'
                    : event.sync === 'outdated'
                      ? '변경 반영'
                      : 'Google Calendar에 추가'}
                </span>
              </Button>
            )}
          </div>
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
