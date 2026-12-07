import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { AIBubble, Button, FilterChip, Input } from '@/components/ui'
import { DocumentTable } from './DocumentTable'
import {
  MOCK_DOCUMENTS,
  STATUS_LABEL,
  STATUS_ORDER,
  countByStatus,
  sortDocuments,
  type DocumentFilter,
} from './documentList'

/** 내 문서 목록 · Figma 「내 문서」 */
export function DocumentsPage() {
  const navigate = useNavigate()
  // TODO: 문서 목록 API 연결 후 교체
  const documents = sortDocuments(MOCK_DOCUMENTS)
  const [filter, setFilter] = useState<DocumentFilter>('all')
  const [query, setQuery] = useState('')

  const counts = countByStatus(documents)
  // 정렬상 첫 번째 검토 필요 문서가 마감이 가장 가까운 문서예요.
  const mostUrgent = documents.find((document) => document.status === 'needs_review')
  const keyword = query.trim().toLowerCase()
  const visibleDocuments = documents.filter(
    (document) =>
      (filter === 'all' || document.status === filter) &&
      document.title.toLowerCase().includes(keyword),
  )

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto px-7 py-[22px]">
      <PageHeader
        crumb="내 문서"
        title="내 문서"
        right={
          <Button onClick={() => navigate('/upload')}>
            <Plus aria-hidden className="size-4" strokeWidth={2.5} />
            문서 올리기
          </Button>
        }
      />

      <AIBubble>
        {mostUrgent ? (
          <>
            검토가 남은 문서가 {counts.needs_review}개 있어요. 마감이 가까운{' '}
            <strong>{mostUrgent.title}</strong>부터 확인해 보세요.
          </>
        ) : (
          '검토가 남은 문서가 없어요. 확정한 내용은 체크리스트와 일정에서 볼 수 있어요.'
        )}
      </AIBubble>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="상태로 거르기" className="flex flex-wrap gap-2">
          <FilterChip selected={filter === 'all'} onClick={() => setFilter('all')}>
            전체 {documents.length}
          </FilterChip>
          {STATUS_ORDER.map((status) => (
            <FilterChip key={status} selected={filter === status} onClick={() => setFilter(status)}>
              {STATUS_LABEL[status]} {counts[status]}
            </FilterChip>
          ))}
        </div>
        <div className="relative w-64">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-2"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="문서 이름으로 찾기"
            aria-label="문서 이름으로 찾기"
            className="pl-10"
          />
        </div>
      </div>

      <DocumentTable documents={visibleDocuments} />

      <div className="flex flex-wrap justify-between gap-2 type-caption text-ink-2">
        <p>문서 {documents.length}개 · 검토가 남은 문서를 먼저 보여 줘요</p>
        <p>원본 파일은 분석 직후 삭제돼요. 근거 문장과 위치만 남아 있어요.</p>
      </div>
    </div>
  )
}
