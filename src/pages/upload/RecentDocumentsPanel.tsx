import { Lock } from 'lucide-react'
import { Link } from 'react-router'
import { Badge, type BadgeTone } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatShortDate } from '@/lib/format'

interface RecentDocument {
  id: string
  title: string
  tone: BadgeTone
  statusLabel: string
  analyzedAt: string
}

// TODO: 문서 목록 API 연결 후 교체
const RECENT_DOCUMENTS: RecentDocument[] = [
  {
    id: 'rent-support',
    title: '청년 월세 지원 모집 공고',
    tone: 'review',
    statusLabel: '검토 필요 2',
    analyzedAt: '2026-09-30T09:00:00+09:00',
  },
  {
    id: 'national-scholarship',
    title: '국가장학금 2차 신청 안내',
    tone: 'confirmed',
    statusLabel: '확정됨',
    analyzedAt: '2026-09-26T09:00:00+09:00',
  },
  {
    id: 'startup-voucher',
    title: '청년 창업 바우처 공고',
    tone: 'confirmed',
    statusLabel: '확정됨',
    analyzedAt: '2026-09-18T09:00:00+09:00',
  },
  {
    id: 'culture-card',
    title: '문화누리카드 발급 안내.jpg',
    tone: 'failed',
    statusLabel: '분석 실패 · 시간 초과',
    analyzedAt: '2026-09-15T09:00:00+09:00',
  },
]

function RecentDocumentItem({ document }: { document: RecentDocument }) {
  const needsReview = document.tone === 'review'
  const date = formatShortDate(document.analyzedAt)
  const className = cn('block rounded-lg px-3.5 py-3', needsReview && 'bg-review-soft')
  const content = (
    <>
      <p className="truncate type-body-15 text-ink">{document.title}</p>
      <p className="mt-1 flex items-center gap-1.5 type-caption text-ink-2">
        <Badge tone={document.tone}>{document.statusLabel}</Badge>
        {document.tone === 'failed' ? date : `${date} 분석`}
      </p>
    </>
  )

  // 분석에 실패한 문서는 검토할 결과가 없어요.
  if (document.tone === 'failed') return <div className={className}>{content}</div>

  return (
    <Link
      to={`/documents/${document.id}/review`}
      className={cn(className, !needsReview && 'transition-colors hover:bg-canvas')}
    >
      {content}
    </Link>
  )
}

export function RecentDocumentsPanel() {
  return (
    <aside className="flex w-[340px] shrink-0 flex-col overflow-y-auto border-l border-line bg-surface p-6">
      <h2 className="type-heading-17">최근 문서</h2>
      <ul className="mt-4 flex flex-col gap-2">
        {RECENT_DOCUMENTS.map((document) => (
          <li key={document.id}>
            <RecentDocumentItem document={document} />
          </li>
        ))}
      </ul>
      <div className="mt-auto flex gap-2 rounded-lg bg-canvas p-4">
        <Lock aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-2" />
        <p className="type-caption text-ink">
          원본 파일은 분석 뒤 삭제돼서 목록에는 정리된 결과만 남아요.
        </p>
      </div>
    </aside>
  )
}
