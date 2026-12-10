import { useCallback, useEffect, useState } from 'react'
import { fetchPendingChanges, resolvePendingChanges } from '@/lib/analysisJobs'
import type { PendingChange } from '@/types/analysis'
import { getPendingErrorMessage, type PendingDecision } from './pendingChanges'

/**
 * 반영 대기 변경 — 체크리스트 · 일정을 만든 뒤 항목을 다시 확정하면 생겨요.
 * 화면에 들어올 때 한 번 불러오고, 확정 후 pendingChangeCount 가 0보다 크면 reload 해요.
 */
export function usePendingChanges(jobId: number) {
  const [changes, setChanges] = useState<PendingChange[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const response = await fetchPendingChanges(jobId, signal)
        if (signal?.aborted) return null
        setChanges(response.items)
        return response.items
      } catch {
        // 목록을 못 받아도 검토는 계속할 수 있어요. 안내 배너만 안 보여요.
        return null
      }
    },
    [jobId],
  )

  useEffect(() => {
    if (!Number.isInteger(jobId) || jobId < 1) return
    const controller = new AbortController()
    void reload(controller.signal)
    return () => controller.abort()
  }, [jobId, reload])

  /** 고른 대로 한 번에 처리해요. 성공하면 남은 변경 목록을 돌려줘요. */
  const resolve = useCallback(
    async (decisions: Record<number, PendingDecision>) => {
      const ids = Object.keys(decisions).map(Number)
      const apply = ids.filter((id) => decisions[id] === 'apply')
      const discard = ids.filter((id) => decisions[id] === 'discard')
      if (apply.length === 0 && discard.length === 0) return changes

      setSaving(true)
      setError(null)
      try {
        const response = await resolvePendingChanges(jobId, apply, discard)
        setChanges(response.items)
        return response.items
      } catch (caught) {
        setError(getPendingErrorMessage(caught))
        // 이미 처리됐거나 바뀐 경우가 있어서 최신 목록으로 다시 맞춰요.
        await reload()
        return null
      } finally {
        setSaving(false)
      }
    },
    [changes, jobId, reload],
  )

  return { changes, saving, error, clearError: () => setError(null), reload, resolve }
}
