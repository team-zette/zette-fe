import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { RefreshCw } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { AIBubble, Button, Card } from '@/components/ui'
import { ApiError } from '@/lib/api'
import { formatShortDate, formatTime } from '@/lib/format'
import { getDisplayTitle } from '@/pages/documents/documentList'
import { EvidencePanel } from './EvidencePanel'
import { ReviewItemList } from './ReviewItemList'
import { createTasks, getCreateTasksErrorMessage, type CreateTasksResult } from './createTasks'
import {
  STATUS_LABEL,
  STATUS_ORDER,
  countByStatus,
  getInitialSelectedId,
  getReviewStatus,
  needsValueBeforeConfirm,
  type ReviewFilter,
  type ReviewItem,
} from './reviewItems'
import { PendingChangesDialog } from './PendingChangesDialog'
import type { PendingDecision } from './pendingChanges'
import { usePendingChanges } from './usePendingChanges'
import { useReviewResult } from './useReviewResult'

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
  const inputRef = useRef<HTMLInputElement>(null)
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
  const visibleItems =
    filter === 'all' ? items : items.filter((item) => getReviewStatus(item) === filter)
  const currentId = visibleItems.some((item) => item.itemId === selectedId)
    ? selectedId
    : getInitialSelectedId(visibleItems)
  const selectedItem = visibleItems.find((item) => item.itemId === currentId)
  const counts = countByStatus(items)
  const title = getDisplayTitle(result)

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
        setCreateError('확정한 항목 중에 할 일·일정으로 만들 항목이 없어요.')
      } else if (next.skippedScheduleCount > 0) {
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
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-4 px-7 pt-[22px]">
        <PageHeader
          crumb={`내 문서 > ${title}`}
          title="공고를 이렇게 읽었어요"
          right={
            <p className="text-right type-caption text-ink-2">
              {result.fileName}
              <br />
              {formatShortDate(result.completedAt)} {formatTime(result.completedAt)} 분석 · 원본
              삭제됨
            </p>
          }
        />
        <AIBubble>
          분석 결과 {items.length}개를 확인해 주세요. 확인 대기 {counts.awaiting_confirmation}개 ·
          검토 필요 {counts.needs_review}개.{' '}
          {counts.needs_review > 0 && '검토 필요 항목을 먼저 봐 주세요. '}
          <strong>확정한 항목만</strong> 체크리스트와 일정에 들어가요.
        </AIBubble>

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

        <ReviewItemList
          items={visibleItems}
          total={items.length}
          counts={counts}
          filter={filter}
          onFilterChange={setFilter}
          selectedId={currentId}
          pendingIds={pendingIds}
          onSelect={(item) => setSelectedId(item.itemId)}
          onEdit={handleEdit}
          onConfirm={handleConfirm}
          onExclude={handleExclude}
          onRevert={(item) => void review.revertItem(item)}
        />

        <footer className="flex items-center justify-between gap-4 pb-[22px]">
          <div className="min-w-0">
            <p className="type-body-13 text-ink-2">
              {STATUS_ORDER.map((status) => `${STATUS_LABEL[status]} ${counts[status]}`).join(
                ' · ',
              )}
            </p>
            {footerMessage ? (
              <p role="alert" className="type-caption text-error">
                {footerMessage}
              </p>
            ) : created ? (
              <p role="status" className="type-caption text-ink-2">
                {getSkippedText(created)}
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
            <div className="flex shrink-0 gap-2">
              {created.scheduleCount !== null && (
                <Button variant="outline" size="lg" onClick={() => navigate('/schedule')}>
                  일정 보기
                </Button>
              )}
              {created.checklistId !== null && (
                <Button size="lg" onClick={() => navigate(`/checklists/${created.checklistId}`)}>
                  체크리스트 보기
                </Button>
              )}
            </div>
          ) : (
            <Button
              size="lg"
              className="shrink-0"
              disabled={counts.confirmed === 0 || creating}
              onClick={() => void handleCreate()}
            >
              {creating ? '만드는 중…' : `확정한 ${counts.confirmed}개로 할 일·일정 만들기`}
            </Button>
          )}
        </footer>
      </div>

      {selectedItem && (
        <EvidencePanel
          // 다른 항목을 고르거나 값·상태가 바뀌면 입력값을 새로 채워요.
          key={`${selectedItem.itemId}-${selectedItem.confirmationStatus}-${selectedItem.excluded}-${selectedItem.editedValue?.text ?? ''}`}
          item={selectedItem}
          pending={pendingIds.has(selectedItem.itemId)}
          inputRef={inputRef}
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
    </>
  )
}
