import { useCallback, useEffect, useState } from 'react'
import { confirmAnalysisItems, fetchAnalysisResult, updateAnalysisItem } from '@/lib/analysisJobs'
import type {
  AnalysisItem,
  AnalysisResultResponse,
  UpdateAnalysisItemRequest,
} from '@/types/analysis'
import {
  getItemErrorMessage,
  isSameValue,
  toEditedValue,
  toReviewItems,
  type ReviewItem,
} from './reviewItems'

interface ResultState {
  status: 'loading' | 'error' | 'success'
  result: AnalysisResultResponse | null
  items: ReviewItem[]
  error: unknown
}

/** 확정 API 는 항목을 돌려주지 않아서, 백엔드와 같은 규칙으로 화면 값만 바꿔요. */
function applyConfirm(item: ReviewItem): ReviewItem {
  if (item.confirmationStatus === 'CONFIRMED') return item
  return {
    ...item,
    confirmationStatus: 'CONFIRMED',
    confirmedAt: new Date().toISOString(),
    confirmedValue: item.excluded
      ? null
      : (item.editedValue ?? {
          text: item.sourceValue ?? '',
          normalizedValue: item.normalizedValue,
        }),
  }
}

/** 검토 화면 데이터 — 결과 조회 + 항목 수정 · 제외 · 확정 */
export function useReviewResult(jobId: number) {
  const [state, setState] = useState<ResultState>({
    status: 'loading',
    result: null,
    items: [],
    error: null,
  })
  const [pendingIds, setPendingIds] = useState<ReadonlySet<number>>(new Set())
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    if (!Number.isInteger(jobId) || jobId < 1) return
    const controller = new AbortController()
    setState({ status: 'loading', result: null, items: [], error: null })
    fetchAnalysisResult(jobId, controller.signal)
      .then((result) => {
        setState({ status: 'success', result, items: toReviewItems(result), error: null })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setState({ status: 'error', result: null, items: [], error })
      })
    return () => controller.abort()
  }, [jobId])

  const replaceItem = useCallback((itemId: number, next: (item: ReviewItem) => ReviewItem) => {
    setState((current) => ({
      ...current,
      items: current.items.map((item) => (item.itemId === itemId ? next(item) : item)),
    }))
  }, [])

  /** 같은 항목에 요청이 겹치지 않게 막고, 실패하면 문구를 띄워요. */
  const runItemAction = useCallback(
    async (item: ReviewItem, action: () => Promise<void>) => {
      if (pendingIds.has(item.itemId)) return
      setActionError(null)
      setPendingIds((current) => new Set(current).add(item.itemId))
      try {
        await action()
      } catch (error) {
        setActionError(getItemErrorMessage(error))
      } finally {
        setPendingIds((current) => {
          const next = new Set(current)
          next.delete(item.itemId)
          return next
        })
      }
    },
    [pendingIds],
  )

  /** PATCH 후 서버가 돌려준 항목으로 바꿔요. */
  const patch = useCallback(
    async (item: ReviewItem, body: UpdateAnalysisItemRequest): Promise<ReviewItem> => {
      const updated: AnalysisItem = await updateAnalysisItem(item.itemId, body)
      const next: ReviewItem = { ...updated, field: item.field }
      replaceItem(item.itemId, () => next)
      return next
    },
    [replaceItem],
  )

  const confirm = useCallback(
    async (item: ReviewItem) => {
      await confirmAnalysisItems(jobId, [item.itemId])
      replaceItem(item.itemId, applyConfirm)
    },
    [jobId, replaceItem],
  )

  /** 지금 값 그대로 확정 */
  const confirmItem = (item: ReviewItem) => runItemAction(item, () => confirm(item))

  /** 제외하고 바로 "제외로 확정" — 확정해야 체크리스트 · 일정에서 빠져요. */
  const excludeItem = (item: ReviewItem) =>
    runItemAction(item, async () => {
      const updated = item.excluded ? item : await patch(item, { excluded: true })
      await confirm(updated)
    })

  /** 입력한 값으로 저장하고 확정 */
  const saveAndConfirm = (item: ReviewItem, text: string) =>
    runItemAction(item, async () => {
      const body: UpdateAnalysisItemRequest = {}
      const editedValue = toEditedValue(item, text)
      if (!isSameValue(editedValue, item.editedValue)) body.editedValue = editedValue
      if (item.excluded) body.excluded = false
      const updated = Object.keys(body).length > 0 ? await patch(item, body) : item
      await confirm(updated)
    })

  /**
   * 되돌리기
   * - 재확정 필요: 마지막 확정 상태로 돌리고 다시 확정 (확정값이 없으면 "제외로 확정"했던 항목)
   * - 제외: 제외만 풀어요. 확정했던 항목이면 '재확정 필요'가 돼요.
   */
  const revertItem = (item: ReviewItem) =>
    runItemAction(item, async () => {
      if (item.confirmationStatus === 'NEEDS_RECONFIRM') {
        const { confirmedValue } = item
        let body: UpdateAnalysisItemRequest
        if (!confirmedValue) {
          body = { excluded: true }
        } else {
          // 확정값이 AI 값 그대로였으면 수정값을 지워서 AI 값으로 돌려요.
          const isAiValue =
            confirmedValue.text === item.sourceValue &&
            isSameValue(confirmedValue.normalizedValue, item.normalizedValue)
          body = { editedValue: isAiValue ? null : confirmedValue, excluded: false }
        }
        const updated = await patch(item, body)
        await confirm(updated)
        return
      }
      if (item.excluded) await patch(item, { excluded: false })
    })

  return {
    ...state,
    pendingIds,
    actionError,
    clearActionError: () => setActionError(null),
    confirmItem,
    excludeItem,
    saveAndConfirm,
    revertItem,
  }
}
