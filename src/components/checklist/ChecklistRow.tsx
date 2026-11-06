import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Button, Checkbox, Input } from '@/components/ui'
import { cn } from '@/lib/cn'

/** Figma: Checklist Row — 기본 · hover · 완료 · 수정 중 · 삭제 확인 */
export interface ChecklistRowProps {
  title: string
  /** 예: '분석 결과 · 제출 서류' */
  source: string
  done: boolean
  editing?: boolean
  deleting?: boolean
  onToggle: (done: boolean) => void
  onEdit?: () => void
  onDelete?: () => void
  onSave?: (title: string) => void
  onCancel?: () => void
  onConfirmDelete?: () => void
}

export function ChecklistRow({
  title,
  source,
  done,
  editing = false,
  deleting = false,
  onToggle,
  onEdit,
  onDelete,
  onSave,
  onCancel,
  onConfirmDelete,
}: ChecklistRowProps) {
  const [draft, setDraft] = useState(title)

  if (editing) {
    return (
      <div className="flex items-center gap-3.5 bg-surface px-[18px] py-3.5">
        <Checkbox checked={done} onCheckedChange={onToggle} label={title} />
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          autoFocus
          className="min-w-0 flex-1"
        />
        <Button
          variant="brand"
          size="sm"
          onClick={() => draft.trim() && onSave?.(draft.trim())}
        >
          저장
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setDraft(title)
            onCancel?.()
          }}
        >
          취소
        </Button>
      </div>
    )
  }

  if (deleting) {
    return (
      <div className="flex items-center gap-3.5 bg-error-soft px-[18px] py-3.5">
        <Checkbox checked={done} onCheckedChange={onToggle} label={title} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="type-body-15 text-ink">{title}</p>
          <p className="type-caption text-error">
            이 항목을 삭제할까요? 되돌릴 수 없어요.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onCancel}>
          취소
        </Button>
        <Button variant="danger" size="sm" onClick={onConfirmDelete}>
          삭제
        </Button>
      </div>
    )
  }

  return (
    <div className="group flex items-center gap-3.5 bg-surface px-[18px] py-3.5 hover:bg-surface-soft">
      <Checkbox checked={done} onCheckedChange={onToggle} label={title} />

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p
          className={cn(
            'type-body-15',
            done ? 'text-ink-3 line-through' : 'text-ink',
          )}
        >
          {title}
        </p>
        <p className="type-caption text-ink-2">{source}</p>
      </div>

      {!done && (
        <div className="flex opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            aria-label="수정"
            onClick={onEdit}
            className="grid size-9 place-items-center rounded-sm text-ink-2 hover:bg-line"
          >
            <Pencil aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            aria-label="삭제"
            onClick={onDelete}
            className="grid size-9 place-items-center rounded-sm text-ink-2 hover:bg-line"
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}