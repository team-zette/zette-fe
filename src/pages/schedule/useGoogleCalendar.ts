import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from '@/lib/api'
import {
  authorizeGoogleCalendar,
  disconnectGoogleCalendar,
  exportGoogleCalendar,
  getGoogleCalendarConnection,
} from '@/lib/scheduleApi'
import type {
  GoogleCalendarConnection,
  GoogleCalendarExportAction,
  ScheduleResponse,
} from '@/types/schedule'

const ENABLED = import.meta.env.VITE_GOOGLE_CALENDAR_ENABLED !== 'false'

interface ExportRequest {
  id: number
  action: GoogleCalendarExportAction
}

interface ExportResult extends ExportRequest {
  title: string
  error?: string
}

interface ExportRecord {
  signature?: string
  failedAction?: GoogleCalendarExportAction
}

const signature = (item: ScheduleResponse) =>
  JSON.stringify([item.name, item.startDate, item.endDate, item.deadline])

function readStored<T>(key: string, fallback: T): T {
  try {
    const value = sessionStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}

function store(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function useGoogleCalendar(
  userId: number | undefined,
  items: ScheduleResponse[],
  schedulesReady: boolean,
  oauthResult: string | null,
) {
  const enabled = ENABLED && userId !== undefined
  const pendingKey = `zette:google-calendar:pending:${userId}`
  const recordsKey = `zette:google-calendar:exports:${userId}`
  const [connection, setConnection] = useState<GoogleCalendarConnection | null>(null)
  const [connectionError, setConnectionError] = useState('')
  const [connectionRevision, setConnectionRevision] = useState(0)
  const [records, setRecords] = useState<Record<number, ExportRecord>>(() =>
    readStored(recordsKey, {}),
  )
  const [results, setResults] = useState<ExportResult[]>([])
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const running = useRef(false)
  const mounted = useRef(false)
  const callbackHandled = useRef(false)

  const refreshConnection = () => {
    setConnectionError('')
    setConnectionRevision((revision) => revision + 1)
  }

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    void getGoogleCalendarConnection(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setConnection(result)
          setConnectionError('')
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setConnection(null)
          setConnectionError(
            error instanceof ApiError && error.status === 404
              ? '이 서버에는 Google Calendar 연동 API가 없어요.'
              : 'Google Calendar 연결 상태를 확인하지 못했어요.',
          )
        }
      })
    return () => controller.abort()
  }, [enabled, connectionRevision])

  useEffect(() => {
    if (enabled) store(recordsKey, records)
  }, [enabled, records, recordsKey])

  const exportSchedules = useCallback(
    async (requests: ExportRequest[]) => {
      if (
        !enabled ||
        connection?.status !== 'CONNECTED' ||
        connection.reauthRequired ||
        running.current ||
        !requests.length
      )
        return
      running.current = true
      setBusy(true)
      setResults([])
      setActionError('')
      const nextResults: ExportResult[] = []
      try {
        for (const request of requests) {
          if (!mounted.current) break
          const item = items.find(({ scheduleId }) => scheduleId === request.id)
          const result = { ...request, title: item?.name ?? '삭제되었거나 찾을 수 없는 일정' }
          if (!item) {
            nextResults.push({ ...result, error: '이 일정을 추가할 수 없어요.' })
            continue
          }
          try {
            const exported = await exportGoogleCalendar(request.id, request.action)
            if (
              exported.status !== 'SUCCEEDED' ||
              exported.scheduleId !== request.id ||
              !exported.externalEventId
            ) {
              throw new Error('Unexpected export response')
            }
            if (mounted.current) {
              setRecords((previous) => ({
                ...previous,
                [request.id]: { signature: signature(item) },
              }))
            }
            nextResults.push(result)
          } catch (error) {
            const code = error instanceof ApiError ? error.code : undefined
            const retryAction =
              request.action === 'UPDATE' && error instanceof ApiError && error.status === 404
                ? 'CREATE'
                : request.action
            nextResults.push({
              ...result,
              action: retryAction,
              error:
                retryAction !== request.action
                  ? '등록된 이벤트를 찾을 수 없어요. 다시 추가할 수 있어요.'
                  : error instanceof ApiError
                    ? error.message
                    : 'Google Calendar에 일정을 반영하지 못했어요.',
            })
            if (mounted.current) {
              setRecords((previous) => ({
                ...previous,
                [request.id]: {
                  signature:
                    retryAction === request.action ? previous[request.id]?.signature : undefined,
                  failedAction: retryAction,
                },
              }))
              if (code === 'REAUTH_REQUIRED') {
                setConnection(
                  (previous) =>
                    previous && { ...previous, status: 'REAUTH_REQUIRED', reauthRequired: true },
                )
              }
              if (code === 'INTEGRATION_UNAVAILABLE') {
                setConnection((previous) => previous && { ...previous, status: 'UNAVAILABLE' })
              }
            }
          }
        }
      } finally {
        running.current = false
        if (mounted.current) {
          setResults(nextResults)
          setBusy(false)
        }
      }
    },
    [connection, enabled, items],
  )

  useEffect(() => {
    if (!enabled || !oauthResult || callbackHandled.current) return
    if (oauthResult === 'connected' && (!connection || !schedulesReady)) return

    callbackHandled.current = true
    const pending = readStored<ExportRequest[]>(pendingKey, [])
    store(pendingKey, [])
    if (
      oauthResult === 'connected' &&
      connection?.status === 'CONNECTED' &&
      !connection.reauthRequired
    ) {
      void exportSchedules(pending)
    }
  }, [connection, enabled, exportSchedules, oauthResult, pendingKey, schedulesReady])

  function connect(requests: ExportRequest[] = []) {
    if (!enabled || running.current) return
    setActionError('')
    if (!store(pendingKey, requests) && requests.length) {
      setActionError('선택한 일정을 저장하지 못했어요. 연결 후 다시 선택해 주세요.')
      return
    }
    running.current = true
    setBusy(true)
    authorizeGoogleCalendar()
  }

  async function disconnect() {
    if (!enabled || running.current) return false
    running.current = true
    setBusy(true)
    setActionError('')
    try {
      await disconnectGoogleCalendar()
      setConnection({
        provider: 'google',
        status: 'DISCONNECTED',
        connectedAt: null,
        reauthRequired: false,
      })
      setResults([])
      store(pendingKey, [])
      refreshConnection()
      return true
    } catch (error) {
      setActionError(
        error instanceof ApiError ? error.message : 'Google Calendar 연결을 해제하지 못했어요.',
      )
      return false
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  function getSync(item: ScheduleResponse) {
    const record = records[item.scheduleId]
    if (record?.failedAction) return 'failed' as const
    if (!record?.signature) return 'unknown' as const
    return record.signature === signature(item) ? ('synced' as const) : ('outdated' as const)
  }

  function requestFor(id: number): ExportRequest {
    return {
      id,
      action: records[id]?.failedAction ?? (records[id]?.signature ? 'UPDATE' : 'CREATE'),
    }
  }

  return {
    enabled,
    connection,
    connectionError,
    refreshConnection,
    actionError,
    busy,
    results,
    getSync,
    requestFor,
    connect,
    disconnect,
    exportSchedules,
  }
}
