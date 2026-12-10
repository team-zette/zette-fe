import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { confirmAnalysisItems, fetchAnalysisResult, updateAnalysisItem } from '@/lib/analysisJobs'
import type {
  AnalysisItem,
  AnalysisResultResponse,
  NormalizedValue,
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

export interface UseReviewResultOptions {
  /** 확정 후 처리 전 반영 대기 변경이 있으면 불려요. (체크리스트 · 일정을 만든 뒤 다시 확정한 경우) */
  onPendingChanges?: (count: number, signal: AbortSignal) => void
}

/** 검토 화면 데이터 — 결과 조회 + 항목 수정 · 제외 · 확정 */
export function useReviewResult(jobId: number, { onPendingChanges }: UseReviewResultOptions = {}) {
  // 콜백이 바뀌어도 confirm 을 새로 만들지 않도록 ref 에 담아요.
  const onPendingChangesRef = useRef(onPendingChanges)
  useEffect(() => {
    onPendingChangesRef.current = onPendingChanges
  })

  const view = useRef<AbortController | null>(null)
  useLayoutEffect(() => {
    const controller = new AbortController()
    view.current = controller
    return () => controller.abort()
  }, [jobId])

  const isActive = useCallback(() => view.current?.signal.aborted === false, [])

  const [state, setState] = useState<ResultState>({
    status: 'loading',
    result: null,
    items: [],
    error: null,
  })
  const pendingItemIds = useRef(new Set<number>())
  const [pendingIds, setPendingIds] = useState<ReadonlySet<number>>(new Set())
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    if (!Number.isInteger(jobId) || jobId < 1) return
    const signal = view.current?.signal
    if (!signal) return
    setState({ status: 'loading', result: null, items: [], error: null })
    fetchAnalysisResult(jobId, signal)
      .then((result) => {
        if (signal.aborted) return
        setState({ status: 'success', result, items: toReviewItems(result), error: null })
      })
      .catch((error: unknown) => {
        if (signal.aborted) return
        setState({ status: 'error', result: null, items: [], error })
      })
  }, [jobId])

  const replaceItem = useCallback(
    (itemId: number, next: (item: ReviewItem) => ReviewItem) => {
      if (!isActive()) return
      setState((current) => ({
        ...current,
        items: current.items.map((item) => (item.itemId === itemId ? next(item) : item)),
      }))
    },
    [isActive],
  )

  /** 같은 항목에 요청이 겹치지 않게 막고, 실패하면 문구를 띄워요. */
  const runItemAction = useCallback(
    async (
      item: ReviewItem,
      action: (beforeConfirm: (saved: boolean) => void) => Promise<void>,
    ) => {
      const signal = view.current?.signal
      const active = pendingItemIds.current
      if (!signal || signal.aborted || active.has(item.itemId)) return
      active.add(item.itemId)
      setPendingIds(new Set(active))
      setActionError(null)
      let confirmation: { saved: boolean } | undefined
      try {
        await action((saved) => {
          confirmation = { saved }
        })
      } catch (error) {
        if (signal.aborted) return
        const message = getItemErrorMessage(error, confirmation ? 'confirm' : undefined)
        setActionError(confirmation?.saved ? `변경값은 저장됐어요. ${message}` : message)
      } finally {
        active.delete(item.itemId)
        if (!signal.aborted) setPendingIds(new Set(active))
      }
    },
    [],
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
      // 이미 요청한 저장·확정은 원래 문서에 완료하고 화면 갱신만 제한해요.
      const { pendingChangeCount } = await confirmAnalysisItems(jobId, [item.itemId])
      const signal = view.current?.signal
      if (!signal || signal.aborted) return
      replaceItem(item.itemId, applyConfirm)
      if (pendingChangeCount > 0) onPendingChangesRef.current?.(pendingChangeCount, signal)
    },
    [jobId, replaceItem],
  )

  /** 지금 값 그대로 확정 */
  const confirmItem = (item: ReviewItem) =>
    runItemAction(item, (beforeConfirm) => {
      beforeConfirm(false)
      return confirm(item)
    })

  /** 제외하고 바로 "제외로 확정" — 확정해야 체크리스트 · 일정에서 빠져요. */
  const excludeItem = (item: ReviewItem) =>
    runItemAction(item, async (beforeConfirm) => {
      const updated = item.excluded ? item : await patch(item, { excluded: true })
      beforeConfirm(updated !== item)
      await confirm(updated)
    })

  /**
   * 입력한 값으로 저장하고 확정
   * 날짜 항목은 달력에서 고른 구조화 값(normalizedValue)을 같이 넘겨요. 글자 항목은 생략해요.
   */
  const saveAndConfirm = (
    item: ReviewItem,
    text: string,
    normalizedValue?: NormalizedValue | null,
  ) =>
    runItemAction(item, async (beforeConfirm) => {
      const body: UpdateAnalysisItemRequest = {}
      const editedValue = toEditedValue(item, text, normalizedValue)
      if (!isSameValue(editedValue, item.editedValue)) body.editedValue = editedValue
      if (item.excluded) body.excluded = false
      const updated = Object.keys(body).length > 0 ? await patch(item, body) : item
      beforeConfirm(updated !== item)
      await confirm(updated)
    })

  /**
   * 되돌리기
   * - 재확정 필요: 마지막 확정 상태로 돌리고 다시 확정 (확정값이 없으면 "제외로 확정"했던 항목)
   * - 제외: 제외만 풀어요. 확정했던 항목이면 '재확정 필요'가 돼요.
   */
  const revertItem = (item: ReviewItem) =>
    runItemAction(item, async (beforeConfirm) => {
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
        const exclusionChanged = body.excluded !== item.excluded
        const valueChanged =
          body.editedValue !== undefined && !isSameValue(body.editedValue, item.editedValue)
        const updated = exclusionChanged || valueChanged ? await patch(item, body) : item
        beforeConfirm(updated !== item)
        await confirm(updated)
        return
      }
      if (item.excluded) await patch(item, { excluded: false })
    })

  return {
    ...state,
    isActive,
    pendingIds,
    actionError,
    clearActionError: () => setActionError(null),
    confirmItem,
    excludeItem,
    saveAndConfirm,
    revertItem,
  }
}
