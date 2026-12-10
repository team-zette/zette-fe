import { useEffect, useRef, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Badge, Button } from '@/components/ui'
import { ApiError } from '@/lib/api'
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

function getDeleteErrorMessage(error: unknown) {
  if (error instanceof ApiError && error.status === 409) return '분석이 끝난 뒤 삭제할 수 있어요.'
  if (error instanceof ApiError && error.status === 401) {
    return '로그인이 필요해요. 로그인한 뒤 다시 시도해 주세요.'
  }
  return '문서를 삭제하지 못했어요. 다시 시도해 주세요.'
}

interface DeleteConfirmRowProps {
  title: string
  deleting: boolean
  error: string | null
  onCancel: () => void
  onConfirm: () => void
}

/** 쓰레기통을 누른 뒤 — 체크리스트 항목 삭제 확인(ChecklistRow)과 같은 모양 */
function DeleteConfirmRow({ title, deleting, error, onCancel, onConfirm }: DeleteConfirmRowProps) {
  return (
    <div
      className="flex items-center gap-3 bg-error-soft px-5 py-3"
      onKeyDown={(event) => event.key === 'Escape' && !deleting && onCancel()}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate type-body-15 text-ink">{title}</p>
        <p role="alert" className="type-caption text-error">
          {error ??
            '이 문서를 삭제할까요? 이 문서로 만든 체크리스트와 일정도 함께 지워지고, 되돌릴 수 없어요.'}
        </p>
      </div>
      {/* 실수로 Enter를 눌러도 지워지지 않게 취소에 먼저 포커스 */}
      <Button variant="outline" size="sm" autoFocus disabled={deleting} onClick={onCancel}>
        취소
      </Button>
      <Button variant="danger" size="sm" loading={deleting} onClick={onConfirm}>
        삭제
      </Button>
    </div>
  )
}

export interface DocumentRowProps {
  item: AnalysisJobListItem
  /** 삭제 확인 뒤 호출 — 실패하면 throw 해서 행에 오류를 보여 줘요. */
  onDelete: (item: AnalysisJobListItem) => Promise<void>
}

export function DocumentRow({ item, onDelete }: DocumentRowProps) {
  const state = getDocumentState(item)
  const title = getDisplayTitle(item)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const trashRef = useRef<HTMLButtonElement>(null)
  const returnFocusRef = useRef(false)

  // 취소하면 쓰레기통 버튼으로 포커스를 돌려줘요.
  useEffect(() => {
    if (!confirming && returnFocusRef.current) {
      returnFocusRef.current = false
      trashRef.current?.focus()
    }
  }, [confirming])

  function cancel() {
    returnFocusRef.current = true
    setConfirming(false)
    setError(null)
  }

  async function confirmDelete() {
    setDeleting(true)
    setError(null)
    try {
      // 성공하면 목록에서 빠지면서 이 행이 사라져요.
      await onDelete(item)
    } catch (err) {
      setError(getDeleteErrorMessage(err))
      setDeleting(false)
    }
  }

  if (confirming) {
    return (
      <li className="border-t border-line">
        <DeleteConfirmRow
          title={title}
          deleting={deleting}
          error={error}
          onCancel={cancel}
          onConfirm={() => void confirmDelete()}
        />
      </li>
    )
  }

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
        ref={trashRef}
        type="button"
        aria-label={`${title} 삭제`}
        // 분석 중인 문서는 서버가 삭제를 막아요. (409 ANALYSIS_IN_PROGRESS)
        disabled={state === 'processing'}
        title={state === 'processing' ? '분석이 끝난 뒤 삭제할 수 있어요.' : undefined}
        onClick={() => setConfirming(true)}
        className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-sm text-ink-2 transition-colors hover:bg-line hover:text-ink focus-visible:outline-2 focus-visible:outline-brand disabled:pointer-events-none disabled:text-ink-disabled"
      >
        <Trash2 aria-hidden className="size-4" />
      </button>
    </li>
  )
}
