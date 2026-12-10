import { Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui'
import { cn } from '@/lib/cn'
import { daysUntil, formatDate, formatDateTime, formatDDay } from '@/lib/format'
import type { AnalysisJobListItem } from '@/types/analysisJob'
import {
  STATE_TONE,
  TABLE_GRID,
  URGENT_DAYS,
  getBadgeText,
  getDisplayTitle,
  getDocumentLink,
  getDocumentState,
  getFileType,
  getSummaryText,
} from './documentList'

function EmptyCell() {
  return (
    <p className="type-body-14 text-ink-2">
      <span aria-hidden>–</span>
      <span className="sr-only">마감 없음</span>
    </p>
  )
}

function DeadlineCell({ item }: { item: AnalysisJobListItem }) {
  const state = getDocumentState(item)
  if (state === 'processing' || state === 'failed' || !item.deadline) return <EmptyCell />

  const { deadline, deadlineHasTime } = item
  // 일정으로 만들기 전이라 AI가 찾은 값이면 회색 + (미확정)으로 보여 줘요.
  const isConfirmed = item.deadlineConfirmed !== false
  const days = daysUntil(deadline)

  return (
    <div>
      <p className="flex items-baseline gap-1.5 whitespace-nowrap">
        <span className={cn('type-body-14', isConfirmed ? 'text-ink' : 'text-ink-2')}>
          {deadlineHasTime ? formatDateTime(deadline) : formatDate(deadline)}
        </span>
        <span
          className={cn(
            'type-caption',
            days < 0 ? 'text-ink-2' : days <= URGENT_DAYS ? 'text-error' : 'text-brand',
          )}
        >
          {formatDDay(deadline)}
        </span>
      </p>
      {!isConfirmed && <p className="type-caption text-ink-2">(미확정)</p>}
    </div>
  )
}

export interface DocumentRowProps {
  item: AnalysisJobListItem
  /** 쓰레기통 버튼 — TODO: 문서 삭제 API(DELETE /api/analysis-jobs/{jobId}) 연결 */
  onDelete?: (item: AnalysisJobListItem) => void
}

export function DocumentRow({ item, onDelete }: DocumentRowProps) {
  const state = getDocumentState(item)
  const title = getDisplayTitle(item)

  return (
    // 버튼은 링크 안에 넣을 수 없어서, 행 위에 겹쳐 올려요.
    <li className="relative border-t border-line">
      <Link
        to={getDocumentLink(item)}
        className={cn(
          TABLE_GRID,
          'px-5 py-3 transition-colors hover:bg-surface-soft',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand',
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="w-12 shrink-0 rounded-md bg-excluded py-0.5 text-center type-caption text-ink-2">
            {getFileType(item.fileName)}
          </span>
          <div className="min-w-0">
            <p className="truncate type-body-15 text-ink">{title}</p>
            <p className="truncate type-caption text-ink-2">{getSummaryText(item)}</p>
          </div>
        </div>
        <div>
          <Badge tone={STATE_TONE[state]}>{getBadgeText(item)}</Badge>
        </div>
        <p className="type-body-14 text-ink-2">{formatDate(item.completedAt ?? item.createdAt)}</p>
        <DeadlineCell item={item} />
        {/* 쓰레기통 버튼 자리 */}
        <span aria-hidden />
      </Link>
      <button
        type="button"
        aria-label={`${title} 삭제`}
        // 분석 중인 문서는 서버가 삭제를 막아요. (409 ANALYSIS_IN_PROGRESS)
        disabled={state === 'processing'}
        title={state === 'processing' ? '분석이 끝난 뒤 삭제할 수 있어요.' : undefined}
        onClick={() => onDelete?.(item)}
        className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-sm text-ink-2 transition-colors hover:bg-line hover:text-ink focus-visible:outline-2 focus-visible:outline-brand disabled:pointer-events-none disabled:text-ink-disabled"
      >
        <Trash2 aria-hidden className="size-4" />
      </button>
    </li>
  )
}
