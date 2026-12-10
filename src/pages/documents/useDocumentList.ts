import { useEffect, useRef, useState } from 'react'
import { fetchAnalysisJobs } from '@/lib/analysisJobs'
import type {
  AnalysisJobListCounts,
  AnalysisJobListFilter,
  AnalysisJobListItem,
} from '@/types/analysisJob'
import { PAGE_SIZE } from './documentList'

interface ListState {
  status: 'loading' | 'error' | 'success'
  items: AnalysisJobListItem[]
  counts: AnalysisJobListCounts | null
  totalElements: number
  page: number
  error: unknown
}

const INITIAL_STATE: ListState = {
  status: 'loading',
  items: [],
  counts: null,
  totalElements: 0,
  page: 0,
  error: null,
}

/**
 * 내 문서 목록을 불러와요.
 * 필터나 검색어가 바뀌면 첫 페이지부터 다시 불러오고, loadMore 로 다음 페이지를 이어 붙여요.
 */
export function useDocumentList(filter: AnalysisJobListFilter, keyword: string) {
  const [state, setState] = useState<ListState>(INITIAL_STATE)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [loadMoreFailed, setLoadMoreFailed] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  // 필터가 바뀐 뒤 늦게 도착한 예전 응답을 버리기 위한 번호
  const requestIdRef = useRef(0)

  useEffect(() => {
    const requestId = ++requestIdRef.current
    const controller = new AbortController()
    setState((current) => ({ ...current, status: 'loading', error: null }))
    setIsLoadingMore(false)
    setLoadMoreFailed(false)

    fetchAnalysisJobs({ filter, keyword, page: 0, size: PAGE_SIZE }, controller.signal)
      .then((response) => {
        if (requestId !== requestIdRef.current) return
        setState({
          status: 'success',
          items: response.items,
          counts: response.counts,
          totalElements: response.totalElements,
          page: 0,
          error: null,
        })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || requestId !== requestIdRef.current) return
        setState((current) => ({ ...current, status: 'error', error }))
      })

    return () => controller.abort()
  }, [filter, keyword, reloadKey])

  async function loadMore() {
    if (isLoadingMore || state.status !== 'success') return
    const requestId = requestIdRef.current
    const nextPage = state.page + 1
    setIsLoadingMore(true)
    setLoadMoreFailed(false)

    try {
      const response = await fetchAnalysisJobs({ filter, keyword, page: nextPage, size: PAGE_SIZE })
      if (requestId !== requestIdRef.current) return
      setState((current) => {
        // 그사이 새 문서가 올라와 페이지가 밀리면 같은 문서가 또 올 수 있어서 걸러요.
        const loadedIds = new Set(current.items.map((item) => item.jobId))
        return {
          ...current,
          items: [...current.items, ...response.items.filter((item) => !loadedIds.has(item.jobId))],
          counts: response.counts,
          totalElements: response.totalElements,
          page: nextPage,
        }
      })
    } catch {
      if (requestId === requestIdRef.current) setLoadMoreFailed(true)
    } finally {
      if (requestId === requestIdRef.current) setIsLoadingMore(false)
    }
  }

  /**
   * 삭제한 문서를 목록에서 빼요. 불러온 페이지는 그대로 두고,
   * 필터 숫자만 1개짜리 요청으로 새로 받아요. (실패하면 다음 새로고침 때 맞춰져요)
   */
  function removeItem(jobId: number) {
    const requestId = requestIdRef.current
    setState((current) => ({
      ...current,
      items: current.items.filter((item) => item.jobId !== jobId),
      totalElements: Math.max(current.totalElements - 1, 0),
    }))
    fetchAnalysisJobs({ filter, keyword, page: 0, size: 1 })
      .then((response) => {
        if (requestId !== requestIdRef.current) return
        setState((current) => ({
          ...current,
          counts: response.counts,
          totalElements: response.totalElements,
        }))
      })
      .catch(() => {})
  }

  return {
    ...state,
    removeItem,
    hasMore: state.status === 'success' && state.items.length < state.totalElements,
    isLoadingMore,
    loadMoreFailed,
    loadMore,
    reload: () => setReloadKey((key) => key + 1),
  }
}
