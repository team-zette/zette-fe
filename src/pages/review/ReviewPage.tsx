import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { RefreshCw } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, Card } from '@/components/ui'
import { cn } from '@/lib/cn'
import { ApiError } from '@/lib/api'
import { formatShortDate, formatTime } from '@/lib/format'
import { getDisplayTitle } from '@/pages/documents/documentList'
import type { AnalysisFieldKey } from '@/types/analysis'
import { EvidencePanel } from './EvidencePanel'
import { ReviewItemList } from './ReviewItemList'
import { ReviewSummary } from './ReviewSummary'
import { createTasks, getCreateTasksErrorMessage, type CreateTasksResult } from './createTasks'
import {
  countByStatus,
  getReviewStatus,
  needsValueBeforeConfirm,
  type ReviewFilter,
  type ReviewItem,
} from './reviewItems'
import { PendingChangesDialog } from './PendingChangesDialog'
import type { PendingDecision } from './pendingChanges'
import { usePendingChanges } from './usePendingChanges'
import { useReviewResult } from './useReviewResult'

const TABS = [
  { id: 'summary', label: '핵심 요약' },
  { id: 'detail', label: '상세 검토' },
] as const
type ReviewTab = (typeof TABS)[number]['id']

function getLoadErrorMessage(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 401) return '로그인이 풀렸어요. 다시 로그인해 주세요.'
    if (error.status === 404) return '문서를 찾을 수 없어요. 삭제됐거나 내 문서가 아니에요.'
    if (error.code === 'RESULT_NOT_READY') {
      return '아직 분석 중이거나 분석에 실패한 문서예요. 내 문서 목록에서 상태를 확인해 주세요.'
    }
  }
  return '분석 결과를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'
}

function getSkippedText(result: CreateTasksResult) {
  return `날짜가 정해지지 않은 항목 ${result.skippedScheduleCount}개는 일정에 넣지 못했어요.`
}

/** 기능 3.1 · 3.2 · Figma 「검토 화면 v1」 */
export function ReviewPage() {
  const { documentId } = useParams()
  return <ReviewDocument key={documentId} jobId={Number(documentId)} />
}

function ReviewDocument({ jobId }: { jobId: number }) {
  const validJobId = Number.isInteger(jobId) && jobId > 0
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const evidenceRef = useRef<HTMLElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const summaryTabRef = useRef<HTMLButtonElement>(null)
  const detailTabRef = useRef<HTMLButtonElement>(null)
  const pending = usePendingChanges(jobId)
  const [pendingOpen, setPendingOpen] = useState(false)
  const review = useReviewResult(jobId, {
    // 다시 확정해서 이미 만든 체크리스트 · 일정과 달라지면 바로 물어봐요.
    onPendingChanges: (_count, signal) => {
      void pending.reload(signal).then((items) => {
        if (!signal.aborted && items && items.length > 0) setPendingOpen(true)
      })
    },
  })
  const [filter, setFilter] = useState<ReviewFilter>('all')
  const [tab, setTab] = useState<ReviewTab>('summary')
  const [openedFields, setOpenedFields] = useState<ReadonlySet<AnalysisFieldKey>>(() => new Set())
  const [selectedId, setSelectedId] = useState<number>()
  const [creating, setCreating] = useState(false)
  const [createError, setCreateError] = useState<string | null>(null)
  const [created, setCreated] = useState<CreateTasksResult | null>(null)

  if (!validJobId || review.status !== 'success' || !review.result) {
    const message = !validJobId
      ? '문서를 찾을 수 없어요.'
      : review.status === 'error'
        ? getLoadErrorMessage(review.error)
        : null
    return (
      <div className="flex min-w-0 flex-1 flex-col gap-4 px-7 pt-[22px]">
        <PageHeader crumb="내 문서" title="공고를 이렇게 읽었어요" />
        {message ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <p role="alert" className="type-body-14 text-ink-2">
              {message}
            </p>
            <Button variant="outline" onClick={() => navigate('/documents')}>
              내 문서 목록으로
            </Button>
          </div>
        ) : (
          <p role="status" className="py-20 text-center type-body-14 text-ink-2">
            분석 결과를 불러오고 있어요.
          </p>
        )}
      </div>
    )
  }

  const { result, items, pendingIds } = review
  function matchesFilter(item: ReviewItem, next: ReviewFilter) {
    const status = getReviewStatus(item)
    return (
      next === 'all' ||
      status === next ||
      (next === 'attention' && (status === 'needs_review' || status === 'reconfirm'))
    )
  }
  const visibleItems = items.filter((item) => matchesFilter(item, filter))
  const selectedItem = visibleItems.find(
    (item) => item.itemId === selectedId && openedFields.has(item.field),
  )
  const counts = countByStatus(items)
  const title = getDisplayTitle(result)

  function selectTab(next: ReviewTab) {
    flushSync(() => setTab(next))
    pageRef.current?.scrollTo(0, 0)
  }

  function selectFilter(next: ReviewFilter) {
    setFilter(next)
    setSelectedId(undefined)
    setOpenedFields(
      new Set(
        next === 'all'
          ? []
          : items.filter((item) => matchesFilter(item, next)).map((item) => item.field),
      ),
    )
  }

  function openField(field: AnalysisFieldKey) {
    setFilter('all')
    setOpenedFields(new Set([field]))
    setSelectedId(undefined)
    selectTab('detail')
    detailTabRef.current?.focus()
  }

  function toggleField(field: AnalysisFieldKey) {
    if (selectedItem?.field === field) setSelectedId(undefined)
    setOpenedFields((current) => {
      const next = new Set(current)
      if (next.has(field)) next.delete(field)
      else next.add(field)
      return next
    })
  }

  function handleSelect(item: ReviewItem) {
    flushSync(() => setSelectedId(item.itemId))
    if (window.matchMedia('(width < 80rem)').matches) {
      evidenceRef.current?.focus({ preventScroll: true })
      evidenceRef.current?.scrollIntoView({ block: 'start' })
    }
  }

  function handleEdit(item: ReviewItem) {
    // 패널이 이 항목으로 바뀐 뒤에 입력창으로 포커스를 옮겨요.
    flushSync(() => setSelectedId(item.itemId))
    inputRef.current?.focus()
  }

  function handleConfirm(item: ReviewItem) {
    // 문서에서 못 찾은 항목은 값을 먼저 입력받아요. (그냥 확정하면 409 ITEM_HAS_NO_VALUE)
    if (needsValueBeforeConfirm(item)) {
      handleEdit(item)
      return
    }
    setCreated(null)
    void review.confirmItem(item)
  }

  function handleExclude(item: ReviewItem) {
    setSelectedId(item.itemId)
    void review.excludeItem(item)
  }

  async function handleCreate() {
    setCreating(true)
    setCreateError(null)
    setCreated(null)
    try {
      const next = await createTasks(jobId)
      if (!review.isActive()) return
      if (next.checklistId === null && next.scheduleCount === null) {
        setCreateError(
          [...new Set([next.checklistIssue, next.scheduleIssue])].filter(Boolean).join(' '),
        )
      } else if (next.checklistId !== null && next.scheduleIssue) {
        navigate(`/checklists/${next.checklistId}`, {
          state: {
            creationNotice: {
              checklistId: String(next.checklistId),
              jobId,
              message: `체크리스트가 준비됐어요. ${next.scheduleIssue}`,
            },
          },
        })
      } else if (next.skippedScheduleCount > 0 || next.checklistIssue) {
        // 못 넣은 일정이 있으면 바로 넘어가지 않고 알려 줘요.
        setCreated(next)
      } else {
        navigate(next.checklistId !== null ? `/checklists/${next.checklistId}` : '/schedule')
      }
    } catch (error) {
      if (review.isActive()) setCreateError(getCreateTasksErrorMessage(error))
    } finally {
      if (review.isActive()) setCreating(false)
    }
  }

  async function handleResolve(decisions: Record<number, PendingDecision>) {
    const remaining = await pending.resolve(decisions)
    if (remaining && remaining.length === 0) setPendingOpen(false)
  }

  function closePending() {
    setPendingOpen(false)
    pending.clearError()
  }

  const footerMessage = review.actionError ?? createError

  return (
    <div
      ref={pageRef}
      className={cn(
        'flex min-h-0 min-w-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-5 sm:px-7',
        tab === 'detail' && 'xl:overflow-hidden',
      )}
    >
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div className="min-w-0">
          <p className="type-caption text-ink-2">내 문서 · 분석 결과 검토</p>
          <h1 className="mt-1 type-heading-26 wrap-anywhere text-ink">{title}</h1>
        </div>
        <p className="min-w-0 type-caption wrap-anywhere text-ink-2">
          {result.fileName !== title && <span className="block">{result.fileName}</span>}
          {formatShortDate(result.completedAt)} {formatTime(result.completedAt)} 분석 · 원본 삭제됨
        </p>
      </header>

      <div
        role="tablist"
        aria-label="공고 검토 화면"
        className="flex shrink-0 gap-5 border-b border-line"
      >
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            ref={id === 'summary' ? summaryTabRef : detailTabRef}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            className={cn(
              'border-b-2 px-1 py-2 type-body-15 font-semibold focus-visible:outline-2 focus-visible:outline-brand',
              tab === id ? 'border-brand text-brand-dark' : 'border-transparent text-ink-2',
            )}
            onClick={() => selectTab(id)}
            onKeyDown={(event) => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
              event.preventDefault()
              const next =
                event.key === 'Home'
                  ? 'summary'
                  : event.key === 'End'
                    ? 'detail'
                    : id === 'summary'
                      ? 'detail'
                      : 'summary'
              selectTab(next)
              const targetRef = next === 'summary' ? summaryTabRef : detailTabRef
              targetRef.current?.focus()
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {pending.changes.length > 0 && !pendingOpen && (
        <Card tone="emphasis" role="status" className="flex items-center gap-3">
          <RefreshCw aria-hidden className="size-4 shrink-0 text-review-ink" />
          <p className="min-w-0 flex-1 type-body-14 text-ink">
            체크리스트·일정에 아직 반영하지 않은 변경이 {pending.changes.length}개 있어요.
          </p>
          <Button size="sm" variant="outline" onClick={() => setPendingOpen(true)}>
            확인하기
          </Button>
        </Card>
      )}

      <div
        id="panel-summary"
        role="tabpanel"
        aria-labelledby="tab-summary"
        hidden={tab !== 'summary'}
      >
        {tab === 'summary' && (
          <ReviewSummary
            items={items}
            onOpenField={openField}
            onOpenNeedsReview={() => {
              selectFilter('attention')
              selectTab('detail')
              detailTabRef.current?.focus()
            }}
          />
        )}
      </div>
      <div
        id="panel-detail"
        role="tabpanel"
        aria-labelledby="tab-detail"
        className={cn(
          tab === 'detail' && 'flex min-h-0 min-w-0 shrink-0 flex-col gap-4 xl:flex-1 xl:shrink',
        )}
        hidden={tab !== 'detail'}
      >
        {tab === 'detail' && (
          <>
            <div className="grid min-h-0 min-w-0 shrink-0 gap-5 xl:flex-1 xl:shrink xl:grid-cols-[minmax(0,1fr)_minmax(320px,38%)]">
              <ReviewItemList
                items={visibleItems}
                allItems={items}
                openedFields={openedFields}
                onToggleField={toggleField}
                counts={counts}
                filter={filter}
                onFilterChange={selectFilter}
                selectedId={selectedItem?.itemId}
                pendingIds={pendingIds}
                onSelect={handleSelect}
                onEdit={handleEdit}
                onConfirm={handleConfirm}
                onExclude={handleExclude}
                onRevert={(item) => void review.revertItem(item)}
              />
              {selectedItem && (
                <EvidencePanel
                  key={`${selectedItem.itemId}-${selectedItem.confirmationStatus}-${selectedItem.excluded}-${selectedItem.editedValue?.text ?? ''}`}
                  item={selectedItem}
                  pending={pendingIds.has(selectedItem.itemId)}
                  panelRef={evidenceRef}
                  inputRef={(element) => {
                    inputRef.current = element
                  }}
                  onConfirm={(value, normalizedValue) => {
                    setCreated(null)
                    void review.saveAndConfirm(selectedItem, value, normalizedValue)
                  }}
                  onExclude={() => {
                    setCreated(null)
                    handleExclude(selectedItem)
                  }}
                />
              )}
              {!selectedItem && (
                <p className="hidden self-start py-4 type-body-14 text-ink-2 xl:block">
                  항목을 선택하면 원문 근거와 수정값을 확인할 수 있어요.
                </p>
              )}
            </div>
            <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
              <div className="min-w-0">
                {footerMessage ? (
                  <p role="alert" className="type-caption text-error">
                    {footerMessage}
                  </p>
                ) : created ? (
                  <p role="status" className="type-caption text-ink-2">
                    {[
                      created.scheduleCount !== null &&
                        `일정 ${created.scheduleCount}개가 준비됐어요.`,
                      created.checklistIssue,
                      created.skippedScheduleCount > 0 && getSkippedText(created),
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  </p>
                ) : (
                  <p className="type-caption text-ink-2">
                    {counts.reconfirm > 0
                      ? '재확정이 필요한 항목은 다시 확정해야 체크리스트·일정에 반영돼요.'
                      : '확정하지 않은 항목은 체크리스트·일정에 들어가지 않아요.'}
                  </p>
                )}
              </div>
              {created ? (
                <div className="flex flex-wrap gap-2">
                  {created.checklistIssue && (
                    <Button
                      variant="outline"
                      size="lg"
                      disabled={creating}
                      onClick={() => void handleCreate()}
                    >
                      다시 시도
                    </Button>
                  )}
                  {created.scheduleCount !== null && (
                    <Button variant="outline" size="lg" onClick={() => navigate('/schedule')}>
                      일정 보기
                    </Button>
                  )}
                  {created.checklistId !== null && (
                    <Button
                      size="lg"
                      onClick={() => navigate(`/checklists/${created.checklistId}`)}
                    >
                      체크리스트 보기
                    </Button>
                  )}
                </div>
              ) : (
                <Button
                  size="lg"
                  className="max-w-full whitespace-normal"
                  disabled={counts.confirmed === 0 || creating}
                  onClick={() => void handleCreate()}
                >
                  {creating ? '만드는 중…' : `확정한 ${counts.confirmed}개로 할 일·일정 만들기`}
                </Button>
              )}
            </footer>
          </>
        )}
      </div>

      {pendingOpen && pending.changes.length > 0 && (
        <PendingChangesDialog
          changes={pending.changes}
          items={items}
          saving={pending.saving}
          error={pending.error}
          onSave={(decisions) => void handleResolve(decisions)}
          onClose={closePending}
        />
      )}
    </div>
  )
}
