import { useEffect, useState } from 'react'
import { Lock } from 'lucide-react'
import { Link } from 'react-router'
import { Badge, Button } from '@/components/ui'
import { fetchAnalysisJobs } from '@/lib/analysisJobs'
import { cn } from '@/lib/cn'
import { formatShortDate } from '@/lib/format'
import {
  STATE_TONE,
  getBadgeText,
  getDisplayTitle,
  getDocumentLink,
  getDocumentState,
} from '@/pages/documents/documentList'
import type { AnalysisJobListItem } from '@/types/analysisJob'

/** 시안에 맞춰 4개만 보여 줘요. */
const RECENT_COUNT = 4

function RecentDocumentItem({ item }: { item: AnalysisJobListItem }) {
  const state = getDocumentState(item)
  const date = formatShortDate(item.completedAt ?? item.createdAt)
  const isUnconfirmed = state === 'unconfirmed'
  const className = cn('block rounded-lg px-3.5 py-3', isUnconfirmed && 'bg-review-soft')
  const content = (
    <>
      <p className="truncate type-body-15 text-ink">{getDisplayTitle(item)}</p>
      <p className="mt-1 flex items-center gap-1.5 type-caption text-ink-2">
        <Badge tone={STATE_TONE[state]}>{getBadgeText(item)}</Badge>
        {state === 'unconfirmed' || state === 'confirmed' ? `${date} 분석` : date}
      </p>
    </>
  )

  // 분석에 실패한 문서는 검토할 결과가 없어서, 지금 이 화면에서 다시 올리면 돼요.
  if (state === 'failed') return <div className={className}>{content}</div>

  return (
    <Link
      to={getDocumentLink(item)}
      className={cn(className, !isUnconfirmed && 'transition-colors hover:bg-canvas')}
    >
      {content}
    </Link>
  )
}

export function RecentDocumentsPanel() {
  const [status, setStatus] = useState<'loading' | 'error' | 'success'>('loading')
  const [items, setItems] = useState<AnalysisJobListItem[]>([])
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading')
    fetchAnalysisJobs({ filter: 'ALL', page: 0, size: RECENT_COUNT }, controller.signal)
      .then((response) => {
        setItems(response.items)
        setStatus('success')
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error')
      })
    return () => controller.abort()
  }, [reloadKey])

  let body
  if (status === 'error') {
    body = (
      <div className="flex flex-col items-start gap-2 type-body-13 text-ink-2">
        <p role="alert">최근 문서를 불러오지 못했어요.</p>
        <Button variant="outline" size="sm" onClick={() => setReloadKey((key) => key + 1)}>
          다시 시도
        </Button>
      </div>
    )
  } else if (status === 'loading' && items.length === 0) {
    body = (
      <p role="status" className="type-body-13 text-ink-2">
        최근 문서를 불러오고 있어요…
      </p>
    )
  } else if (items.length === 0) {
    body = <p className="type-body-13 text-ink-2">아직 올린 문서가 없어요.</p>
  } else {
    body = (
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.jobId}>
            <RecentDocumentItem item={item} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <aside className="flex w-[340px] shrink-0 flex-col overflow-y-auto border-l border-line bg-surface p-6">
      <h2 className="type-heading-17">최근 문서</h2>
      <div className="mt-4">{body}</div>
      <div className="mt-auto flex gap-2 rounded-lg bg-canvas p-4">
        <Lock aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-2" />
        <p className="type-caption text-ink">
          원본 파일은 분석 뒤 삭제돼서 목록에는 정리된 결과만 남아요.
        </p>
      </div>
    </aside>
  )
}
