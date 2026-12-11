import { CalendarDays } from 'lucide-react'
import { Badge, Button, Card, GoogleButton } from '@/components/ui'
import type { GoogleConnectionStatus } from '@/types/schedule'

export function GoogleConnectionCard({
  status,
  onAction,
  disabled,
}: {
  status: GoogleConnectionStatus
  onAction: () => void
  disabled: boolean
}) {
  if (status === 'CONNECTED') {
    return (
      <Card tone="soft" className="flex items-center justify-between gap-4 px-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-brand text-white">
            <CalendarDays size={18} aria-hidden />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <strong className="type-body-14 font-normal">Google Calendar 연결됨</strong>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onAction}
          disabled={disabled}
          className="border-0 bg-transparent px-0 type-caption text-ink-2 hover:bg-transparent"
        >
          관리
        </Button>
      </Card>
    )
  }

  if (status === 'UNAVAILABLE') {
    return (
      <Card tone="soft" className="type-body-13 text-ink-2">
        Google Calendar 연동을 사용할 수 없어요.
      </Card>
    )
  }
  const expired = status === 'REAUTH_REQUIRED'
  return (
    <Card className="flex flex-col items-start gap-2.5">
      <Badge tone={expired ? 'review' : 'excluded'}>{expired ? '권한 만료' : '연결 안 됨'}</Badge>
      <p className="type-body-13 text-ink-2">
        {expired
          ? 'Google Calendar 권한이 만료되거나 철회돼서 새 일정을 넣을 수 없어요. 다시 인증해 주세요.'
          : '일정은 제때 안에서 그대로 볼 수 있어요. 원하면 Google Calendar에도 넣을 수 있어요.'}
      </p>
      <GoogleButton size="sm" onClick={onAction} disabled={disabled}>
        {expired ? '다시 인증' : 'Google Calendar 연결'}
      </GoogleButton>
    </Card>
  )
}
