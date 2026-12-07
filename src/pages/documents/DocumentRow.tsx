import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui'
import { cn } from '@/lib/cn'
import { daysUntil, formatDate, formatDateTime, formatDDay } from '@/lib/format'
import {
  TABLE_GRID,
  URGENT_DAYS,
  getFileType,
  getSummaryText,
  type DocumentSummary,
} from './documentList'

function StatusBadge({ document }: { document: DocumentSummary }) {
  if (document.status === 'needs_review') {
    return <Badge tone="review">검토 필요 {document.reviewCount ?? 0}</Badge>
  }
  if (document.status === 'failed') {
    return (
      <Badge tone="failed">
        {document.failReason ? `분석 실패 · ${document.failReason}` : '분석 실패'}
      </Badge>
    )
  }
  return <Badge tone="confirmed">확정됨</Badge>
}

function DeadlineCell({ document }: { document: DocumentSummary }) {
  if (document.status === 'failed' || !document.deadline) {
    return (
      <p className="type-body-14 text-ink-2">
        <span aria-hidden>–</span>
        <span className="sr-only">마감 없음</span>
      </p>
    )
  }

  const { at, hasTime } = document.deadline
  const days = daysUntil(at)
  return (
    <p className="flex items-baseline gap-1.5 whitespace-nowrap">
      <span className="type-body-14 text-ink">{hasTime ? formatDateTime(at) : formatDate(at)}</span>
      <span
        className={cn(
          'type-caption',
          days < 0 ? 'text-ink-2' : days <= URGENT_DAYS ? 'text-error' : 'text-brand',
        )}
      >
        {formatDDay(at)}
      </span>
    </p>
  )
}

export function DocumentRow({ document }: { document: DocumentSummary }) {
  // 분석 실패 문서는 검토할 결과가 없어서 다시 올리는 화면으로 보내요.
  const to = document.status === 'failed' ? '/upload' : `/documents/${document.id}/review`

  return (
    <li className="border-t border-line">
      <Link
        to={to}
        className={cn(
          TABLE_GRID,
          'px-5 py-3 transition-colors hover:bg-surface-soft',
          'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand',
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="w-12 shrink-0 rounded-md bg-excluded py-0.5 text-center type-caption text-ink-2">
            {getFileType(document.fileName)}
          </span>
          <div className="min-w-0">
            <p className="truncate type-body-15 text-ink">{document.title}</p>
            <p className="truncate type-caption text-ink-2">{getSummaryText(document)}</p>
          </div>
        </div>
        <div>
          <StatusBadge document={document} />
        </div>
        <p className="type-body-14 text-ink-2">{formatDate(document.analyzedAt)}</p>
        <DeadlineCell document={document} />
        <ChevronRight aria-hidden className="size-4 text-ink-2" />
      </Link>
    </li>
  )
}
