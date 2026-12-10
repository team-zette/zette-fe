import { useEffect, useId, useRef, useState } from 'react'
import { Badge, Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { PendingChange } from '@/types/analysis'
import { FIELD_LABEL, type ReviewItem } from './reviewItems'
import { TARGET_LABEL, getChangeView, type PendingDecision } from './pendingChanges'

const DECISION_LABEL: Record<PendingDecision, string> = {
  apply: '반영',
  discard: '그대로 두기',
}

function DecisionToggle({
  name,
  value,
  onChange,
  disabled,
}: {
  name: string
  value: PendingDecision
  onChange: (value: PendingDecision) => void
  disabled: boolean
}) {
  return (
    <div role="radiogroup" className="flex shrink-0 gap-1 rounded-md bg-canvas p-1">
      {(['apply', 'discard'] as const).map((option) => (
        <label
          key={option}
          className={cn(
            'cursor-pointer rounded-sm px-3 py-1 type-body-13 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-brand',
            value === option ? 'bg-surface text-ink shadow-sm' : 'text-ink-2 hover:text-ink',
            disabled && 'pointer-events-none opacity-50',
          )}
        >
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            disabled={disabled}
            onChange={() => onChange(option)}
            className="sr-only"
          />
          {DECISION_LABEL[option]}
        </label>
      ))}
    </div>
  )
}

function ChangeRow({
  change,
  sourceItem,
  decision,
  onDecisionChange,
  disabled,
}: {
  change: PendingChange
  /** 변경을 일으킨 검토 항목 — 삭제 변경에 내 수정값을 보여 줄 때 써요. */
  sourceItem: ReviewItem | undefined
  decision: PendingDecision
  onDecisionChange: (value: PendingDecision) => void
  disabled: boolean
}) {
  const view = getChangeView(change, decision, sourceItem)

  return (
    <li className="flex items-center gap-4 py-3.5">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          {/* 어느 항목에서 생긴 변경인지 — 예: '최종 마감일 → 일정' */}
          {sourceItem && (
            <span className="type-body-13 text-ink-2">{FIELD_LABEL[sourceItem.field]} →</span>
          )}
          <Badge tone="excluded">{TARGET_LABEL[change.targetType]}</Badge>
          {change.changeType === 'DELETE' && <Badge tone="failed">삭제</Badge>}
        </div>
        <p className={cn('mt-1.5 type-body-14', view.muted ? 'text-ink-2' : 'text-ink')}>
          {view.text}
        </p>
        <p className="type-caption text-ink-2">{view.note}</p>
      </div>
      <DecisionToggle
        name={`pending-${change.changeId}`}
        value={decision}
        onChange={onDecisionChange}
        disabled={disabled}
      />
    </li>
  )
}

export interface PendingChangesDialogProps {
  changes: PendingChange[]
  /** 검토 화면 항목 — 변경의 sourceItemId 로 찾아요. */
  items: ReviewItem[]
  saving: boolean
  error: string | null
  onSave: (decisions: Record<number, PendingDecision>) => void
  /** '나중에 할게요' · Esc — 변경은 그대로 남아요. */
  onClose: () => void
}

/**
 * 반영 대기 변경 확인 창 — 열 때만 그려요. (`{open && <PendingChangesDialog … />}`)
 * 이미 만든 체크리스트 · 일정을 다시 확정한 값으로 바꿀지 변경마다 골라요.
 */
export function PendingChangesDialog({
  changes,
  items,
  saving,
  error,
  onSave,
  onClose,
}: PendingChangesDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  // 고르지 않은 변경은 '반영'이에요. 창을 새로 열면 다시 모두 '반영'으로 시작해요.
  const [decisions, setDecisions] = useState<Record<number, PendingDecision>>({})

  // 브라우저 기본 모달로 열어서 포커스 가두기 · 배경 막기를 맡겨요.
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])

  const getDecision = (changeId: number) => decisions[changeId] ?? 'apply'
  const allApply = changes.every((change) => getDecision(change.changeId) === 'apply')

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        if (!saving) onClose()
      }}
      className="m-auto w-[560px] max-w-[calc(100vw-2rem)] rounded-xl bg-surface p-0 text-ink shadow-lg backdrop:bg-overlay-dim"
    >
      <div className="flex max-h-[80vh] flex-col p-6">
        <h2 id={titleId} className="type-heading-20">
          체크리스트·일정에 반영할까요?
        </h2>
        <p className="mt-1 type-body-14 text-ink-2">
          다시 확정한 값이 이미 만든 체크리스트·일정과 달라요. 바꿀 것만 골라 주세요.
        </p>

        <div className="mt-4 flex items-center justify-between">
          <p className="type-body-13 text-ink-2">변경 {changes.length}개</p>
          <button
            type="button"
            disabled={saving || allApply}
            onClick={() => setDecisions({})}
            className="rounded-sm px-2 py-1 type-body-13 text-brand hover:text-brand-dark focus-visible:outline-2 focus-visible:outline-brand disabled:text-ink-disabled"
          >
            모두 반영
          </button>
        </div>

        <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto border-y border-line">
          {changes.map((change) => (
            <ChangeRow
              key={change.changeId}
              change={change}
              sourceItem={items.find((item) => item.itemId === change.sourceItemId)}
              decision={getDecision(change.changeId)}
              disabled={saving}
              onDecisionChange={(value) =>
                setDecisions((current) => ({ ...current, [change.changeId]: value }))
              }
            />
          ))}
        </ul>

        {error && (
          <p role="alert" className="mt-3 type-caption text-error">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" disabled={saving} onClick={onClose}>
            나중에 할게요
          </Button>
          <Button
            disabled={saving || changes.length === 0}
            onClick={() =>
              onSave(
                Object.fromEntries(
                  changes.map((change) => [change.changeId, getDecision(change.changeId)]),
                ),
              )
            }
          >
            {saving ? '저장하는 중…' : '선택한 대로 저장'}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
