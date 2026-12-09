import { useState, type KeyboardEvent } from 'react'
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

const rowBase = 'flex items-center gap-3.5 px-[18px] py-3.5'
const MAX_CHECKLIST_NAME_LENGTH = 255

export function ChecklistRow(props: ChecklistRowProps) {
  const { title, source, done, editing, deleting, onToggle } = props

  if (editing) return <EditingRow {...props} />
  if (deleting) return <DeletingRow {...props} />

  return (
    <div className={cn(rowBase, 'group bg-surface hover:bg-surface-soft')}>
      <Checkbox checked={done} onCheckedChange={onToggle} label={title} />

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className={cn('type-body-15', done ? 'text-ink-3 line-through' : 'text-ink')}>{title}</p>
        <p className="type-caption text-ink-2">{source}</p>
      </div>

      {!done && (
        <div className="flex opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            aria-label={`${title} 수정`}
            onClick={props.onEdit}
            className="grid size-9 place-items-center rounded-sm text-ink-2 hover:bg-line"
          >
            <Pencil aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            aria-label={`${title} 삭제`}
            onClick={props.onDelete}
            className="grid size-9 place-items-center rounded-sm text-ink-2 hover:bg-line"
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </div>
  )
}

/** 편집에 들어갈 때마다 새로 마운트돼서 draft가 항상 현재 제목에서 시작하도록 */
function EditingRow({ title, done, onToggle, onSave, onCancel }: ChecklistRowProps) {
  const [draft, setDraft] = useState(title)
  const trimmed = draft.trim()
  const isValid = trimmed.length > 0 && trimmed.length <= MAX_CHECKLIST_NAME_LENGTH

  const submit = () => {
    if (!isValid) return
    if (trimmed === title) onCancel?.()
    else onSave?.(trimmed)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // 한글 조합 중 Enter는 무시 (조합 확정 Enter 때문에 두 번 저장되는 문제 방지)
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Enter') {
      e.preventDefault()
      submit()
    } else if (e.key === 'Escape') {
      onCancel?.()
    }
  }

  return (
    <div className={cn(rowBase, 'bg-surface')}>
      <Checkbox checked={done} onCheckedChange={onToggle} label={title} />
      <Input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        maxLength={MAX_CHECKLIST_NAME_LENGTH}
        aria-label="항목 이름"
        autoFocus
        className="min-w-0 flex-1"
      />
      <Button variant="brand" size="sm" disabled={!isValid} onClick={submit}>
        저장
      </Button>
      <Button variant="outline" size="sm" onClick={onCancel}>
        취소
      </Button>
    </div>
  )
}

function DeletingRow({ title, done, onToggle, onCancel, onConfirmDelete }: ChecklistRowProps) {
  return (
    <div
      className={cn(rowBase, 'bg-error-soft')}
      onKeyDown={(e) => e.key === 'Escape' && onCancel?.()}
    >
      <Checkbox checked={done} onCheckedChange={onToggle} label={title} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="type-body-15 text-ink">{title}</p>
        <p role="alert" className="type-caption text-error">
          이 항목을 삭제할까요? 되돌릴 수 없어요.
        </p>
      </div>
      {/* 실수로 Enter를 눌러도 지워지지 않게 취소에 먼저 포커스 */}
      <Button variant="outline" size="sm" autoFocus onClick={onCancel}>
        취소
      </Button>
      <Button variant="danger" size="sm" onClick={onConfirmDelete}>
        삭제
      </Button>
    </div>
  )
}
