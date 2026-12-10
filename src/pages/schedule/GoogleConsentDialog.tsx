import { useState } from 'react'
import { Calendar, Check } from 'lucide-react'
import { Button, Card, Checkbox } from '@/components/ui'
import { ScheduleDialog } from './ScheduleDialog'
import { isPeriod, scheduleSubtitle, shortDate, type ScheduleEvent } from './scheduleMapper'

export function GoogleConsentDialog({
  events,
  initialIds,
  onClose,
  onConsent,
  requiresAuthorization,
}: {
  events: ScheduleEvent[]
  initialIds: number[]
  onClose: () => void
  onConsent: (ids: number[]) => void
  requiresAuthorization: boolean
}) {
  const [selected, setSelected] = useState(initialIds)
  const selectedIds = events.filter((event) => selected.includes(event.id)).map((event) => event.id)
  const canConnectOnly = requiresAuthorization && selectedIds.length === 0
  return (
    <ScheduleDialog titleId="google-consent-title" onClose={onClose} focusTitle>
      <div className="flex flex-col gap-4">
        <header className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-md bg-surface-soft text-brand">
            <Calendar size={20} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="google-consent-title"
              tabIndex={-1}
              className="type-heading-17 break-keep outline-none"
            >
              Google Calendar에 일정을 넣을까요?
            </h2>
            <p className="mt-1 type-caption text-ink-2">
              {requiresAuthorization
                ? '일정을 추가하려면 Google Calendar 권한 동의가 필요해요.'
                : 'Google Calendar에 반영할 일정을 골라 주세요.'}
            </p>
          </div>
        </header>
        <Card tone="soft" className="max-h-52 overflow-y-auto px-3 py-1">
          {events.length === 0 && (
            <p className="py-2 type-body-13 text-ink-2">추가할 일정이 없어요.</p>
          )}
          <ul className="divide-y divide-line">
            {events.map((event) => (
              <li key={event.id} className="flex items-center gap-2.5 py-2 type-body-13">
                <Checkbox
                  label={event.title}
                  checked={selected.includes(event.id)}
                  onCheckedChange={(checked) =>
                    setSelected((ids) =>
                      checked ? [...ids, event.id] : ids.filter((id) => id !== event.id),
                    )
                  }
                />
                <span className="min-w-0 flex-1 break-words">{event.title}</span>
                <span className="shrink-0 type-caption text-ink-2">
                  {isPeriod(event) && event.periodStart && event.periodEnd
                    ? `${shortDate(event.periodStart)} – ${shortDate(event.periodEnd)}`
                    : isPeriod(event)
                      ? scheduleSubtitle(event)
                      : [shortDate(event.start), event.endTime].filter(Boolean).join(' ')}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <ul className="flex flex-col gap-1 type-caption text-ink-2">
          <li className="flex items-center gap-2">
            <Check size={14} className="text-brand" aria-hidden />
            고른 일정만 Google Calendar에 반영해요.
          </li>
          <li className="flex items-center gap-2">
            <Check size={14} className="text-brand" aria-hidden />
            권한은 Google 계정 설정에서 언제든 거둘 수 있어요.
          </li>
          <li className="flex items-center gap-2">
            <Check size={14} className="text-brand" aria-hidden />
            동의하지 않아도 제때 안의 일정은 그대로 남아요.
          </li>
        </ul>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={onClose}>
            나중에 할게요
          </Button>
          <Button
            className="flex-1"
            disabled={!selectedIds.length && !canConnectOnly}
            onClick={() => onConsent(selectedIds)}
          >
            {canConnectOnly
              ? '권한 동의하고 연결'
              : requiresAuthorization
                ? `권한 동의하고 ${selectedIds.length}개 반영`
                : `${selectedIds.length}개 반영`}
          </Button>
        </div>
      </div>
    </ScheduleDialog>
  )
}
