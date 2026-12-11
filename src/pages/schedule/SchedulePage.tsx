import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge, Button, Card } from '@/components/ui'
import { ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth/useAuth'
import { cn } from '@/lib/cn'
import { deleteSchedule, getSchedules, updateSchedule } from '@/lib/scheduleApi'
import type { ScheduleResponse, UpdateScheduleRequest } from '@/types/schedule'
import { GoogleConnectionCard } from './GoogleConnectionCard'
import { GoogleConsentDialog } from './GoogleConsentDialog'
import { ScheduleCalendar } from './ScheduleCalendar'
import { ScheduleDialog } from './ScheduleDialog'
import { ScheduleEditDialog } from './ScheduleEditDialog'
import { ScheduleListRow } from './ScheduleListRow'
import { eventsInMonth, toKey } from './scheduleLayout'
import { mapSchedule, type ScheduleEvent } from './scheduleMapper'
import { useScheduleSourceTitles } from './useScheduleSourceTitles'
import { useGoogleCalendar } from './useGoogleCalendar'

const errorMessage = (cause: unknown, fallback: string) =>
  cause instanceof ApiError ? cause.message : fallback

export default function SchedulePage() {
  const { user } = useAuth()
  return <SchedulePageContent key={user?.userId} userId={user?.userId} />
}

function SchedulePageContent({ userId }: { userId: number | undefined }) {
  const [params, setParams] = useSearchParams()
  const [oauthReturn] = useState(() => ({
    result: params.get('googleCalendar'),
    unavailable: params.get('unavailable') === '1',
  }))
  const [today] = useState(() => new Date())
  const [cursor, setCursor] = useState(() => ({
    y: today.getFullYear(),
    m: today.getMonth(),
  }))
  const [items, setItems] = useState<ScheduleResponse[]>([])
  const [load, setLoad] = useState<{
    key: number
    status: 'loading' | 'ready' | 'error'
    message?: string
  }>({
    key: 0,
    status: 'loading',
  })
  const [editing, setEditing] = useState<ScheduleResponse | null>(null)
  const [deleting, setDeleting] = useState<ScheduleResponse | null>(null)
  const [deletePending, setDeletePending] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [consentIds, setConsentIds] = useState<number[] | null>(null)
  const [showConnection, setShowConnection] = useState(false)

  const reloadSchedules = useCallback(() => {
    setLoad(({ key }) => ({ key: key + 1, status: 'loading' }))
  }, [])
  const schedulesReady = load.status === 'ready'
  const google = useGoogleCalendar(userId, items, schedulesReady, oauthReturn.result, reloadSchedules)
  const googleStatus = google.connection?.reauthRequired
    ? 'REAUTH_REQUIRED'
    : google.connection?.status
  const showGoogle = google.enabled && !!googleStatus && googleStatus !== 'UNAVAILABLE'
  // 등록 배지 · 칩 색 · 범례는 연결된 뒤에만 보여요. 연결 전엔 위쪽 연결 카드만 둬요.
  const showSync = google.enabled && googleStatus === 'CONNECTED' && schedulesReady
  const canExport = showGoogle && !google.busy && schedulesReady

  useEffect(() => {
    if (!params.has('googleCalendar')) return
    const next = new URLSearchParams(params)
    next.delete('googleCalendar')
    next.delete('unavailable')
    setParams(next, { replace: true })
  }, [params, setParams])

  const loadKey = load.key
  useEffect(() => {
    const controller = new AbortController()
    getSchedules(controller.signal)
      .then(({ items }) => {
        if (controller.signal.aborted) return
        setItems(items)
        setLoad({ key: loadKey, status: 'ready' })
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return
        setLoad({
          key: loadKey,
          status: 'error',
          message: errorMessage(cause, '일정을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'),
        })
      })
    return () => controller.abort()
  }, [loadKey])

  const sourceTitles = useScheduleSourceTitles(items)
  const events = items.flatMap((item): ScheduleEvent[] => {
    const event = mapSchedule(item, sourceTitles.get(item.jobId))
    return event ? [event] : []
  })
  const monthEvents = eventsInMonth(cursor.y, cursor.m, events)
  const consentEvents = schedulesReady ? monthEvents.filter((event) => event.googleCalendar) : []
  const unregisteredIds = consentEvents
    .filter((event) => event.googleCalendar?.registered === false)
    .map((event) => event.id)
  const selectedEvents = consentIds && schedulesReady
    ? events.filter(
        (event) =>
          event.googleCalendar && (consentIds.includes(event.id) || consentEvents.includes(event)),
      )
    : []
  const status = load.status

  function move(delta: number) {
    setCursor(({ y, m }) => {
      const date = new Date(y, m + delta, 1)
      return { y: date.getFullYear(), m: date.getMonth() }
    })
  }

  async function handleSave(data: UpdateScheduleRequest) {
    if (!editing) return
    await updateSchedule(editing.scheduleId, data)
    reloadSchedules()
  }

  async function handleDelete() {
    if (!deleting || deletePending) return
    setDeletePending(true)
    setDeleteError('')
    try {
      await deleteSchedule(deleting.scheduleId)
      setItems((previous) => previous.filter((item) => item.scheduleId !== deleting.scheduleId))
      setDeleting(null)
    } catch (cause) {
      setDeleteError(errorMessage(cause, '일정을 삭제하지 못했어요. 다시 시도해 주세요.'))
    } finally {
      setDeletePending(false)
    }
  }

  return (
    <div className="flex min-h-0 w-full min-w-0 flex-col overflow-hidden lg:flex-row lg:items-stretch">
      <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 px-3 py-5.5 sm:px-7 [@media(max-height:540px)]:gap-2 [@media(max-height:540px)]:py-2">
        <div className="shrink-0">
          <PageHeader
            crumb="일정"
            title={`${cursor.y}년 ${cursor.m + 1}월`}
            right={
              <div className="flex flex-wrap justify-end gap-1 sm:gap-2">
                <Button variant="outline" size="sm" aria-label="이전 달" onClick={() => move(-1)}>
                  <ChevronLeft size={16} />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="오늘로 이동"
                  onClick={() => setCursor({ y: today.getFullYear(), m: today.getMonth() })}
                >
                  오늘
                </Button>
                <Button variant="outline" size="sm" aria-label="다음 달" onClick={() => move(1)}>
                  <ChevronRight size={16} />
                </Button>
              </div>
            }
          />
        </div>
        <ScheduleCalendar
          key={`${cursor.y}-${cursor.m}`}
          year={cursor.y}
          month={cursor.m}
          events={events}
          todayKey={toKey(today)}
          showSync={showSync}
        />
        <ul className="flex shrink-0 flex-wrap gap-x-4 gap-y-1 type-caption text-ink-2">
          <Legend swatch="bg-brand/15">기간</Legend>
          <Legend swatch="bg-brand">{showSync ? 'Google Calendar 등록 마감' : '마감'}</Legend>
          {showSync && (
            <>
              <Legend swatch="border border-review bg-surface">미등록·등록 여부 미확인</Legend>
              <Legend swatch="bg-error-soft">마지막 반영 실패</Legend>
            </>
          )}
        </ul>
      </section>

      <aside className="flex max-h-[35%] min-h-0 shrink-0 flex-col gap-4 overflow-x-hidden overflow-y-auto overscroll-y-contain border-line bg-surface p-5 sm:max-h-[40%] lg:max-h-none lg:w-95 lg:border-l">
        {google.enabled && googleStatus && (
          <GoogleConnectionCard
            status={googleStatus}
            disabled={google.busy}
            onAction={() => {
              if (googleStatus === 'CONNECTED') setShowConnection(true)
              else setConsentIds(unregisteredIds)
            }}
          />
        )}
        {google.enabled && !googleStatus && (
          <Card tone="soft" className="type-body-13 text-ink-2">
            {google.connectionError ? (
              <>
                <p role="alert">{google.connectionError}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={google.refreshConnection}
                >
                  다시 시도
                </Button>
              </>
            ) : (
              <p role="status">Google Calendar 연결 상태를 확인하는 중이에요.</p>
            )}
          </Card>
        )}
        {google.enabled && oauthReturn.result === 'failed' && (
          <Card tone="emphasis" role="status" className="type-body-13">
            {oauthReturn.unavailable
              ? '서버에서 Google Calendar 연동을 사용할 수 없어요.'
              : 'Google Calendar 연결이 완료되지 않았어요. 필요할 때 다시 연결해 주세요.'}
          </Card>
        )}
        {canExport && googleStatus === 'CONNECTED' && consentEvents.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            disabled={google.busy}
            onClick={() => setConsentIds(unregisteredIds)}
          >
            Google Calendar에 일정 선택해 반영
          </Button>
        )}
        {google.actionError && !showConnection && (
          <p role="alert" className="type-body-13 text-error">
            {google.actionError}
          </p>
        )}
        {google.busy && !showConnection && (
          <p role="status" className="type-body-13 text-ink-2">
            Google Calendar 요청을 처리하는 중이에요.
          </p>
        )}
        <h2 className="type-heading-20">
          이번 달 일정{status === 'ready' ? ` ${monthEvents.length}` : ''}
        </h2>
        {showSync && monthEvents.length > 0 && (
          <p className="type-caption text-ink-2">
            등록과 마지막 반영은 제때에 저장된 기록이에요. 현재 이벤트 상태는 Google Calendar에서
            확인해 주세요.
          </p>
        )}
        {status === 'loading' && (
          <p role="status" className="py-6 type-body-14 text-ink-2">
            일정을 불러오는 중이에요.
          </p>
        )}
        {status === 'error' && (
          <div className="flex flex-col items-start gap-2">
            <p role="alert" className="rounded-md bg-error-soft px-3 py-2 type-body-13 text-error">
              {load.message}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={reloadSchedules}
            >
              다시 시도
            </Button>
          </div>
        )}
        {status === 'ready' &&
          (monthEvents.length === 0 ? (
            <p className="py-6 type-body-14 text-ink-2">이번 달에는 등록된 일정이 없어요.</p>
          ) : (
            <ul className="flex flex-col">
              {monthEvents.map((event) => (
                <ScheduleListRow
                  key={event.id}
                  event={event}
                  googleCanExport={canExport}
                  showSync={showSync}
                  onAddToGoogle={(id) => setConsentIds([id])}
                  onEdit={
                    google.busy
                      ? undefined
                      : (id) => setEditing(items.find((item) => item.scheduleId === id) ?? null)
                  }
                  onDelete={
                    google.busy
                      ? undefined
                      : (id) => {
                          setDeleteError('')
                          setDeleting(items.find((item) => item.scheduleId === id) ?? null)
                        }
                  }
                />
              ))}
            </ul>
          ))}
        {google.results.length > 0 && (
          <GoogleExportResults
            results={google.results}
            canRetry={canExport}
            onRetry={(ids) => setConsentIds(ids)}
          />
        )}
      </aside>
      {editing && (
        <ScheduleEditDialog
          schedule={editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ScheduleDialog
          titleId="schedule-delete-title"
          onClose={() => {
            if (!deletePending) setDeleting(null)
          }}
        >
          <div className="flex flex-col gap-4">
            <h2 id="schedule-delete-title" className="type-heading-20">
              일정을 삭제할까요?
            </h2>
            <p className="type-body-14 break-words">‘{deleting.name}’ 일정을 삭제해요.</p>
            {google.enabled && (
              <p className="type-body-13 text-ink-2">
                Google Calendar에 등록한 이벤트는 Google Calendar에서 삭제할 수 있어요.
              </p>
            )}
            {deleteError && (
              <p role="alert" className="type-body-13 text-error">
                {deleteError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" disabled={deletePending} onClick={() => setDeleting(null)}>
                취소
              </Button>
              <Button variant="danger" loading={deletePending} onClick={handleDelete}>
                삭제
              </Button>
            </div>
          </div>
        </ScheduleDialog>
      )}
      {showGoogle && !google.busy && consentIds && (
        <GoogleConsentDialog
          events={selectedEvents}
          initialIds={consentIds}
          onClose={() => setConsentIds(null)}
          requiresAuthorization={googleStatus !== 'CONNECTED'}
          onConsent={(ids) => {
            setConsentIds(null)
            if (googleStatus === 'CONNECTED') void google.exportSchedules(ids)
            else google.connect(ids)
          }}
        />
      )}
      {showConnection && (
        <ScheduleDialog
          titleId="google-connection-title"
          onClose={() => {
            if (!google.busy) setShowConnection(false)
          }}
        >
          <div className="flex flex-col items-start gap-4">
            <h2 id="google-connection-title" className="type-heading-20">
              Google Calendar 연결 관리
            </h2>
            <p className="type-body-14 text-ink-2">
              연결을 해제해도 제때 일정과 이미 등록한 Google Calendar 이벤트는 남아요.
            </p>
            {google.actionError && (
              <p role="alert" className="type-body-13 text-error">
                {google.actionError}
              </p>
            )}
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={google.busy}
                onClick={() => setShowConnection(false)}
              >
                닫기
              </Button>
              <Button
                variant="danger"
                loading={google.busy}
                onClick={async () => {
                  if (await google.disconnect()) setShowConnection(false)
                }}
              >
                연결 해제
              </Button>
            </div>
          </div>
        </ScheduleDialog>
      )}
    </div>
  )
}

function GoogleExportResults({
  results,
  canRetry,
  onRetry,
}: {
  results: { id: number; title: string; error?: string }[]
  canRetry: boolean
  onRetry: (ids: number[]) => void
}) {
  const failed = results.filter((result) => result.error !== undefined)
  const succeeded = results.length - failed.length
  return (
    <Card tone="soft">
      <div role="status" className="flex flex-wrap items-center gap-2">
        <Badge tone={failed.length ? 'failed' : 'confirmed'}>
          {failed.length ? (succeeded ? '일부 실패' : '실패') : '완료'}
        </Badge>
        <h3 className="type-heading-17">
          {succeeded}개 반영{failed.length ? ` · ${failed.length}개 실패` : ''}
        </h3>
      </div>
      {failed.length > 0 && (
        <>
          <ul className="my-2 space-y-1 type-body-13 text-ink-2">
            {failed.map((result) => (
              <li key={result.id} className="wrap-anywhere">
                {result.title}: {result.error}
              </li>
            ))}
          </ul>
          {canRetry && (
            <Button variant="outline" size="sm" onClick={() => onRetry(failed.map(({ id }) => id))}>
              실패 일정 다시 시도
            </Button>
          )}
        </>
      )}
    </Card>
  )
}

function Legend({ children, swatch }: { children: string; swatch: string }) {
  return (
    <li className="flex items-center gap-1.5">
      <i className={cn('size-2.5 rounded-[3px]', swatch)} aria-hidden />
      {children}
    </li>
  )
}
