import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { fetchAnalysisJobs } from '@/lib/analysisJobs'

const REFRESH_EVENT = 'zette:review-count-refresh'

/** 화면을 옮기지 않고 문서 수가 바뀌었을 때(문서 삭제 등) 배지를 다시 불러오게 해요. */
export function refreshReviewCount() {
  window.dispatchEvent(new Event(REFRESH_EVENT))
}

/**
 * 사이드바 '검토 N' 배지 숫자 — 확정하지 않은 항목이 남은 문서 수 (재확정 필요 포함)
 * 내 문서 목록의 '확정 전' 필터 숫자와 같아요.
 * 검토 화면에서 확정하고 나가면 바로 줄어들도록 화면을 옮길 때마다 다시 불러와요.
 * 불러오지 못하면 null — 배지만 숨겨요.
 */
export function useReviewCount() {
  const { pathname } = useLocation()
  const [count, setCount] = useState<number | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const handleRefresh = () => setRefreshKey((key) => key + 1)
    window.addEventListener(REFRESH_EVENT, handleRefresh)
    return () => window.removeEventListener(REFRESH_EVENT, handleRefresh)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    // 숫자만 필요해서 목록은 1개만 받아요.
    fetchAnalysisJobs({ filter: 'ALL', page: 0, size: 1 }, controller.signal)
      .then((response) => setCount(response.counts.unconfirmed))
      .catch(() => {
        if (!controller.signal.aborted) setCount(null)
      })
    return () => controller.abort()
  }, [pathname, refreshKey])

  return count
}
