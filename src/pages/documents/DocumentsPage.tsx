import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { refreshReviewCount } from '@/components/layout/useReviewCount'
import { AIBubble, Button, FilterChip, Input } from '@/components/ui'
import { deleteAnalysisJob } from '@/lib/analysisJobs'
import { ApiError } from '@/lib/api'
import { useDebouncedValue } from '@/lib/useDebouncedValue'
import type { AnalysisJobListFilter, AnalysisJobListItem } from '@/types/analysisJob'
import { DocumentTable } from './DocumentTable'
import { FILTERS, getDisplayTitle, getDocumentState } from './documentList'
import { useDocumentList } from './useDocumentList'

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 401) {
    return '로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요.'
  }
  return '문서 목록을 불러오지 못했어요.'
}

/** 내 문서 목록 · Figma 「내 문서」 · GET /api/analysis-jobs */
export function DocumentsPage() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState<AnalysisJobListFilter>('ALL')
  const [query, setQuery] = useState('')
  const keyword = useDebouncedValue(query.trim())
  const list = useDocumentList(filter, keyword)

  /** 삭제 성공 · 이미 지워진 문서(404)는 목록에서 빼고 사이드바 배지도 다시 받아요. */
  async function handleDelete(item: AnalysisJobListItem) {
    try {
      await deleteAnalysisJob(item.jobId)
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 404)) throw error
    }
    list.removeItem(item.jobId)
    refreshReviewCount()
  }

  const { counts } = list
  const isFiltered = filter !== 'ALL' || keyword !== ''
  // 서버가 확정 전 문서를 마감이 가까운 순으로 먼저 보내 줘요.
  const mostUrgent = list.items.find((item) => getDocumentState(item) === 'unconfirmed')

  let bubble
  if (!counts) {
    bubble =
      list.status === 'error' ? '문서 목록을 불러오지 못했어요.' : '문서 목록을 불러오고 있어요.'
  } else if (counts.unconfirmed > 0) {
    bubble = (
      <>
        확정 전 문서가 {counts.unconfirmed}개 있어요.
        {mostUrgent && (
          <>
            {' '}
            마감이 가까운 <strong>{getDisplayTitle(mostUrgent)}</strong>부터 확인해 보세요.
          </>
        )}
      </>
    )
  } else if (counts.all === 0 && keyword === '') {
    bubble = '아직 올린 문서가 없어요. 공고문을 올리면 할 일과 일정으로 정리해 드릴게요.'
  } else {
    bubble = '확정 전 문서가 없어요. 확정한 내용은 체크리스트와 일정에서 볼 수 있어요.'
  }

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

      <AIBubble>{bubble}</AIBubble>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="상태로 거르기" className="flex flex-wrap gap-2">
          {FILTERS.map(({ value, label, countKey }) => (
            <FilterChip key={value} selected={filter === value} onClick={() => setFilter(value)}>
              {label}
              {counts && ` ${counts[countKey]}`}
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
            maxLength={100}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="문서 이름으로 찾기"
            aria-label="문서 이름으로 찾기"
            className="pl-10"
          />
        </div>
      </div>

      <DocumentTable
        items={list.items}
        status={list.status}
        errorMessage={getErrorMessage(list.error)}
        onRetry={list.reload}
        empty={
          isFiltered ? (
            <p>찾는 문서가 없어요.</p>
          ) : (
            <>
              <p>아직 올린 문서가 없어요.</p>
              <Button variant="outline" size="sm" onClick={() => navigate('/upload')}>
                문서 올리기
              </Button>
            </>
          )
        }
        hasMore={list.hasMore}
        isLoadingMore={list.isLoadingMore}
        loadMoreFailed={list.loadMoreFailed}
        onLoadMore={list.loadMore}
        onDelete={handleDelete}
      />

      <div className="flex flex-wrap justify-between gap-2 type-caption text-ink-2">
        <p>{counts && `문서 ${counts.all}개 · `}확정 전 문서를 먼저 보여 줘요</p>
        <p>원본 파일은 분석 직후 삭제돼요. 근거 문장과 위치만 남아 있어요.</p>
      </div>
    </div>
  )
}
