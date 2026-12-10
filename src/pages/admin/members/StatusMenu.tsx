import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { MemberStatus } from '@/types/adminMember'
import { STATUS_LABEL, STATUS_OPTIONS } from './membersData'

export interface StatusMenuProps {
  memberId: string
  status: MemberStatus
  onChange: (status: MemberStatus) => void
  /** 표 아래쪽 행은 메뉴가 잘리지 않게 위로 열어요. */
  openUpward?: boolean
}

/** '상태 변경' 버튼 + 드롭다운. 고르면 바로 저장돼요. */
export function StatusMenu({ memberId, status, onChange, openUpward = false }: StatusMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const menuId = useId()
  const withdrawn = status === 'WITHDRAWN'

  // 바깥을 누르면 닫아요.
  useEffect(() => {
    if (!open) return
    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  // 열리면 현재 상태 항목에 포커스를 줘요.
  useEffect(() => {
    if (!open) return
    const current = STATUS_OPTIONS.findIndex((option) => option.status === status)
    itemRefs.current[Math.max(0, current)]?.focus()
  }, [open, status])

  function close() {
    setOpen(false)
    buttonRef.current?.focus()
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[]
    const index = items.indexOf(document.activeElement as HTMLButtonElement)
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      items[(index + step + items.length) % items.length]?.focus()
    } else if (event.key === 'Tab') {
      setOpen(false)
    }
  }

  function select(next: MemberStatus) {
    close()
    if (next !== status) onChange(next)
  }

  const Chevron = open ? ChevronUp : ChevronDown

  return (
    <div ref={rootRef} className="relative inline-block text-left">
      <button
        ref={buttonRef}
        type="button"
        disabled={withdrawn}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`${memberId} 상태 변경`}
        title={withdrawn ? '탈퇴한 회원은 상태를 바꿀 수 없어요.' : undefined}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'flex items-center gap-1 rounded-md border bg-surface px-3 py-1.5 type-body-13 text-ink transition-colors',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
          'disabled:cursor-not-allowed disabled:text-ink-disabled',
          open ? 'border-brand' : 'border-line hover:border-line-strong',
        )}
      >
        상태 변경
        <Chevron aria-hidden className="size-3.5" strokeWidth={2.5} />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={`${memberId} 상태`}
          onKeyDown={handleMenuKeyDown}
          className={cn(
            'absolute right-0 z-20 w-60 rounded-lg bg-surface p-1.5 shadow-md',
            openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
          )}
        >
          {STATUS_OPTIONS.map((option, index) => {
            const current = option.status === status
            return (
              <button
                key={option.status}
                ref={(element) => {
                  itemRefs.current[index] = element
                }}
                type="button"
                role="menuitemradio"
                aria-checked={current}
                onClick={() => select(option.status)}
                className="flex w-full gap-2.5 rounded-md px-3 py-2.5 text-left transition-colors outline-none hover:bg-canvas focus-visible:bg-canvas"
              >
                <Check
                  aria-hidden
                  className={cn('mt-1 size-4 shrink-0 text-brand', !current && 'invisible')}
                  strokeWidth={2.5}
                />
                <span>
                  <span className="block type-body-15 text-ink">{STATUS_LABEL[option.status]}</span>
                  <span className="block type-caption text-ink-2">
                    {current ? '현재 상태' : option.description}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
