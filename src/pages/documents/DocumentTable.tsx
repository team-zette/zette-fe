import type { ReactNode } from 'react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { AnalysisJobListItem } from '@/types/analysisJob'
import { DocumentRow } from './DocumentRow'
import { TABLE_GRID } from './documentList'

export interface DocumentTableProps {
  items: AnalysisJobListItem[]
  status: 'loading' | 'error' | 'success'
  errorMessage: string
  onRetry: () => void
  /** 문서가 없을 때 보여 줄 내용 */
  empty: ReactNode
  hasMore: boolean
  isLoadingMore: boolean
  loadMoreFailed: boolean
  onLoadMore: () => void
  onDelete: (item: AnalysisJobListItem) => Promise<void>
}

function TableMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 border-t border-line py-12 text-center type-body-14 text-ink-2">
      {children}
    </div>
  )
}

export function DocumentTable({
  items,
  status,
  errorMessage,
  onRetry,
  empty,
  hasMore,
  isLoadingMore,
  loadMoreFailed,
  onLoadMore,
  onDelete,
}: DocumentTableProps) {
  const isRefreshing = status === 'loading' && items.length > 0

  let body: ReactNode
  if (status === 'error') {
    body = (
      <TableMessage>
        <p role="alert">{errorMessage}</p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          다시 시도
        </Button>
      </TableMessage>
    )
  } else if (status === 'loading' && items.length === 0) {
    body = (
      <TableMessage>
        <p role="status">문서 목록을 불러오고 있어요…</p>
      </TableMessage>
    )
  } else if (items.length === 0) {
    body = <TableMessage>{empty}</TableMessage>
  } else {
    body = (
      <div className="min-h-0 flex-1 overflow-y-auto">
        <ul
          aria-label="문서 목록"
          aria-busy={isRefreshing || undefined}
          className={cn('transition-opacity', isRefreshing && 'opacity-60')}
        >
          {items.map((item) => (
            <DocumentRow key={item.jobId} item={item} onDelete={onDelete} />
          ))}
        </ul>
        {hasMore && (
          <div className="flex flex-col items-center gap-2 border-t border-line py-4">
            {loadMoreFailed && (
              <p role="alert" className="type-caption text-error">
                더 불러오지 못했어요.
              </p>
            )}
            <Button variant="outline" size="sm" loading={isLoadingMore} onClick={onLoadMore}>
              {loadMoreFailed ? '다시 불러오기' : '더 보기'}
            </Button>
          </div>
        )}
      </div>
    )
  }

  return (
    // 화면이 낮으면 표가 줄어들고 목록만 스크롤돼요. 머리줄과 아래 안내 문구는 그대로 보여요.
    <div className="flex min-h-60 flex-col overflow-hidden rounded-xl bg-surface">
      <div
        aria-hidden
        className={cn(TABLE_GRID, 'bg-surface-soft px-5 py-3 type-caption text-ink-2')}
      >
        <span>문서 이름</span>
        <span>상태</span>
        <span>분석 날짜</span>
        <span>최종 마감</span>
        <span />
      </div>
      {body}
    </div>
  )
}
