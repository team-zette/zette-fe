import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { MemberStatus } from '@/types/adminMember'
import { STATUS_LABEL, STATUS_OPTIONS } from './membersData'

/** 버튼과 메뉴 사이 간격(px) */
const MENU_GAP = 6

export interface StatusMenuProps {
  memberId: number
  status: MemberStatus
  onChange: (status: MemberStatus) => void
}

/** 상태 변경 모달에서 확인할 다음 상태를 선택해요. */
export function StatusMenu({ memberId, status, onChange }: StatusMenuProps) {
  const [open, setOpen] = useState(false)
  // 표의 가로 스크롤 박스에 잘리지 않게 메뉴는 body에 띄우고 화면 좌표로 놓아요.
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({ visibility: 'hidden' })
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const menuId = useId()

  // 아래 공간이 모자라면 위로 열어요.
  useLayoutEffect(() => {
    if (!open) return
    const button = buttonRef.current?.getBoundingClientRect()
    const menuHeight = menuRef.current?.offsetHeight ?? 0
    if (!button) return
    const fitsBelow = button.bottom + MENU_GAP + menuHeight <= window.innerHeight
    setMenuStyle({
      position: 'fixed',
      right: window.innerWidth - button.right,
      top: fitsBelow ? button.bottom + MENU_GAP : button.top - MENU_GAP - menuHeight,
    })
  }, [open])

  // 바깥을 누르거나 화면이 스크롤·리사이즈되면 닫아요.
  useEffect(() => {
    if (!open) return
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node
      if (!rootRef.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false)
    }
    function handleViewportChange(event: Event) {
      if (menuRef.current?.contains(event.target as Node)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('scroll', handleViewportChange, true)
    window.addEventListener('resize', handleViewportChange)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('scroll', handleViewportChange, true)
      window.removeEventListener('resize', handleViewportChange)
      setMenuStyle({ visibility: 'hidden' })
    }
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
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`${memberId} 상태 변경`}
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

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={`${memberId} 상태`}
            onKeyDown={handleMenuKeyDown}
            style={menuStyle}
            className="z-50 w-60 rounded-lg bg-surface p-1.5 shadow-md"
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
                    <span className="block type-body-15 text-ink">
                      {STATUS_LABEL[option.status]}
                    </span>
                    <span className="block type-caption text-ink-2">
                      {current ? '현재 상태' : option.description}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>,
          document.body,
        )}
    </div>
  )
}
