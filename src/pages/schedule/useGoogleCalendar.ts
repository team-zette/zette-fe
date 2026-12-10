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
  ScheduleResponse,
} from '@/types/schedule'
import { getScheduleRegistration } from './scheduleMapper'

const ENABLED = import.meta.env.VITE_GOOGLE_CALENDAR_ENABLED !== 'false'

interface ExportResult {
  id: number
  title: string
  error?: string
}

function readPendingIds(key: string): number[] {
  try {
    const pending: unknown = JSON.parse(sessionStorage.getItem(key) ?? '[]')
    if (!Array.isArray(pending)) return []
    // 이전 화면에서 OAuth를 시작한 경우 저장된 객체에서 ID만 사용해요.
    return pending
      .map((value: unknown) =>
        typeof value === 'object' && value !== null && 'id' in value ? value.id : value,
      )
      .filter((value): value is number => typeof value === 'number' && Number.isSafeInteger(value))
  } catch {
    return []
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
  reloadSchedules: () => void,
) {
  const enabled = ENABLED && userId !== undefined
  const pendingKey = `zette:google-calendar:pending:${userId}`
  const [connection, setConnection] = useState<GoogleCalendarConnection | null>(null)
  const [connectionError, setConnectionError] = useState('')
  const [connectionRevision, setConnectionRevision] = useState(0)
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

  const exportSchedules = useCallback(
    async (ids: number[]) => {
      if (
        !enabled ||
        !schedulesReady ||
        connection?.status !== 'CONNECTED' ||
        connection.reauthRequired ||
        running.current ||
        !ids.length
      )
        return
      running.current = true
      setBusy(true)
      setResults([])
      setActionError('')
      const nextResults: ExportResult[] = []
      let attempted = false
      try {
        for (const id of new Set(ids)) {
          if (!mounted.current) break
          const item = items.find(({ scheduleId }) => scheduleId === id)
          const registration = item && getScheduleRegistration(item)
          const result = { id, title: item?.name ?? '삭제되었거나 찾을 수 없는 일정' }
          if (!registration) {
            nextResults.push({ ...result, error: '일정의 등록 여부를 확인하지 못했어요.' })
            continue
          }
          const action = registration.registered ? 'UPDATE' : 'CREATE'
          try {
            attempted = true
            const exported = await exportGoogleCalendar(id, action)
            if (
              exported.status !== 'SUCCEEDED' ||
              exported.scheduleId !== id ||
              !exported.externalEventId
            ) {
              throw new Error('Unexpected export response')
            }
            nextResults.push(result)
          } catch (error) {
            const code = error instanceof ApiError ? error.code : undefined
            nextResults.push({
              ...result,
              error:
                error instanceof ApiError
                  ? error.message
                  : 'Google Calendar에 일정을 반영하지 못했어요.',
            })
            if (mounted.current) {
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
          if (attempted) reloadSchedules()
          setResults(nextResults)
          setBusy(false)
        }
      }
    },
    [connection, enabled, items, reloadSchedules, schedulesReady],
  )

  useEffect(() => {
    if (!enabled || !oauthResult || callbackHandled.current) return
    if (oauthResult === 'connected' && (!connection || !schedulesReady)) return

    callbackHandled.current = true
    const pending = readPendingIds(pendingKey)
    store(pendingKey, [])
    if (
      oauthResult === 'connected' &&
      connection?.status === 'CONNECTED' &&
      !connection.reauthRequired
    ) {
      void exportSchedules(pending)
    }
  }, [connection, enabled, exportSchedules, oauthResult, pendingKey, schedulesReady])

  function connect(ids: number[] = []) {
    if (!enabled || running.current) return
    setActionError('')
    if (!store(pendingKey, ids) && ids.length) {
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

  return {
    enabled,
    connection,
    connectionError,
    refreshConnection,
    actionError,
    busy,
    results,
    connect,
    disconnect,
    exportSchedules,
  }
}
