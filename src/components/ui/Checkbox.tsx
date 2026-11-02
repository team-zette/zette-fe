import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Figma: Checkbox — 미완료 / 완료 */
export interface CheckboxProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** 화면에 글자가 없을 때 스크린리더용 이름 */
  label?: string
  disabled?: boolean
  className?: string
}

export function Checkbox({ checked, onCheckedChange, label, disabled, className }: CheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'grid size-6 shrink-0 place-items-center rounded-sm border-2 transition-colors',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand',
        'disabled:pointer-events-none disabled:opacity-40',
        checked ? 'border-brand bg-brand text-surface' : 'border-line-strong bg-surface',
        className,
      )}
    >
      {checked && <Check aria-hidden className="size-3.5" strokeWidth={3} />}
    </button>
  )
}
