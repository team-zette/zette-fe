import { useEffect, useState } from 'react'
import { ApiError } from '@/lib/api'
import { fetchAnalysisJob } from '@/lib/analysisJobs'
import type { AnalysisJobResponse } from '@/types/analysisJob'

export const POLL_INTERVAL_MS = 2000
const REQUEST_TIMEOUT_MS = 10_000
const AUTO_POLL_LIMIT_MS = 240_000
const MAX_CONSECUTIVE_ERRORS = 3

interface PollingState {
  job: AnalysisJobResponse | null
  error: unknown
  paused: boolean
}

const initialState: PollingState = { job: null, error: null, paused: false }

function isFatal(error: unknown) {
  return error instanceof ApiError && (error.status === 401 || error.status === 404)
}

function readDeadline(key: string) {
  try {
    const deadline = Number(sessionStorage.getItem(key))
    return Number.isFinite(deadline) && deadline > 0 ? deadline : null
  } catch {
    return null
  }
}

function storeDeadline(key: string, deadline: number) {
  try {
    sessionStorage.setItem(key, String(deadline))
  } catch {
    // 접수 시각이 있는 응답은 저장소 없이도 같은 상한을 적용할 수 있어요.
  }
}

export function useAnalysisJobPolling(jobId: number, retryKey = 0) {
  const [state, setState] = useState<PollingState>(initialState)

  useEffect(() => {
    if (!Number.isSafeInteger(jobId) || jobId < 1) return

    const key = `zette:analysis-poll-until:${jobId}`
    const firstLookupDeadline = Date.now() + AUTO_POLL_LIMIT_MS
    let deadline = Math.min(readDeadline(key) ?? firstLookupDeadline, firstLookupDeadline)
    storeDeadline(key, deadline)
    // 상한 이후 방문이나 수동 재확인은 조회 한 번만 허용해요.
    const singleLookup = Date.now() >= deadline
    let nextPoll: number | undefined
    let limitTimer: number | undefined
    let request: AbortController | undefined
    let requestTimer: number | undefined
    let errorCount = 0
    let stopped = false

    setState(initialState)

    function stop() {
      stopped = true
      window.clearTimeout(nextPoll)
      window.clearTimeout(limitTimer)
      window.clearTimeout(requestTimer)
      request?.abort()
    }

    function pause() {
      stop()
      setState((previous) => ({ ...previous, paused: true }))
    }

    function scheduleLimit() {
      window.clearTimeout(limitTimer)
      limitTimer = window.setTimeout(pause, Math.max(0, deadline - Date.now()))
    }

    async function poll() {
      if (stopped || request || document.hidden) return
      if (!singleLookup && Date.now() >= deadline) {
        pause()
        return
      }

      const controller = new AbortController()
      request = controller
      let timedOut = false
      requestTimer = window.setTimeout(() => {
        timedOut = true
        controller.abort()
      }, REQUEST_TIMEOUT_MS)

      try {
        const job = await fetchAnalysisJob(jobId, controller.signal)
        if (stopped || controller.signal.aborted) return
        errorCount = 0
        if (job.status !== 'PROCESSING') {
          setState({ job, error: null, paused: false })
          stop()
          return
        }

        const createdAt = Date.parse(job.createdAt)
        if (Number.isFinite(createdAt)) {
          deadline = Math.min(deadline, createdAt + AUTO_POLL_LIMIT_MS)
          storeDeadline(key, deadline)
        }
        const paused = singleLookup || Date.now() >= deadline
        setState({ job, error: null, paused })
        if (paused) {
          stop()
          return
        }
        scheduleLimit()
      } catch (error) {
        if (stopped || (controller.signal.aborted && !timedOut)) return
        errorCount += 1
        if (singleLookup || isFatal(error) || errorCount >= MAX_CONSECUTIVE_ERRORS) {
          const lookupError = timedOut
            ? new DOMException('Status request timed out', 'TimeoutError')
            : error
          setState((previous) => ({ ...previous, error: lookupError }))
          stop()
          return
        }
      } finally {
        window.clearTimeout(requestTimer)
        request = undefined
      }

      nextPoll = window.setTimeout(() => {
        nextPoll = undefined
        void poll()
      }, POLL_INTERVAL_MS)
    }

    function handleVisibilityChange() {
      if (!document.hidden && nextPoll === undefined) void poll()
    }

    if (!singleLookup) scheduleLimit()
    void poll()
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [jobId, retryKey])

  return state
}
