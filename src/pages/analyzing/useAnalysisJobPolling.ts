import { useEffect, useState } from 'react'
import { ApiError } from '@/lib/api'
import { fetchAnalysisJob } from '@/lib/analysisJobs'
import type { AnalysisJobResponse } from '@/types/analysisJob'

/** 백엔드와 정한 폴링 간격 (SSE 없음) */
export const POLL_INTERVAL_MS = 2000

/** 네트워크 오류가 이만큼 이어지면 멈추고 안내해요. */
const MAX_CONSECUTIVE_ERRORS = 3

interface PollingState {
  job: AnalysisJobResponse | null
  /** 401 · 404 이거나 연속 실패로 멈췄을 때 */
  error: unknown
}

function isFatal(error: unknown) {
  return error instanceof ApiError && (error.status === 401 || error.status === 404)
}

/**
 * 분석 상태를 2초마다 확인해요.
 * - PROCESSING 이 아니면(성공 · 실패 · 시간초과) 멈춰요.
 * - 탭이 숨겨지면 쉬었다가, 다시 보이면 바로 확인해요.
 * - retryKey 를 바꾸면 처음부터 다시 시작해요.
 */
export function useAnalysisJobPolling(jobId: number, retryKey = 0) {
  const [state, setState] = useState<PollingState>({ job: null, error: null })

  useEffect(() => {
    if (!Number.isInteger(jobId) || jobId < 1) return

    const controller = new AbortController()
    let timer: number | undefined
    let errorCount = 0
    let stopped = false
    let inFlight = false

    setState({ job: null, error: null })

    async function poll() {
      timer = undefined
      if (stopped || inFlight) return
      if (document.hidden) return // 다시 보일 때 visibilitychange 에서 이어가요.

      inFlight = true
      try {
        const job = await fetchAnalysisJob(jobId, controller.signal)
        errorCount = 0
        setState({ job, error: null })
        if (job.status !== 'PROCESSING') stopped = true
      } catch (error) {
        if (controller.signal.aborted) return
        errorCount += 1
        if (isFatal(error) || errorCount >= MAX_CONSECUTIVE_ERRORS) {
          stopped = true
          setState((current) => ({ ...current, error }))
        }
      } finally {
        inFlight = false
      }
      if (!stopped && !controller.signal.aborted) {
        timer = window.setTimeout(() => void poll(), POLL_INTERVAL_MS)
      }
    }

    function handleVisibilityChange() {
      if (!document.hidden && timer === undefined) void poll()
    }

    void poll()
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      stopped = true
      controller.abort()
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [jobId, retryKey])

  return state
}
