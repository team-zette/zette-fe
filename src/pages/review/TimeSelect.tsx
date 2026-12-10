import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'

/** 30분 단위 + 자주 쓰는 23:59. AI가 읽은 18:03 같은 값도 목록에 끼워 넣어요. */
const BASE_TIMES = [
  ...Array.from({ length: 48 }, (_, i) => {
    const hour = String(Math.floor(i / 2)).padStart(2, '0')
    return `${hour}:${i % 2 ? '30' : '00'}`
  }),
  '23:59',
]

function getTimeOptions(current: string): string[] {
  const times =
    !current || BASE_TIMES.includes(current) ? BASE_TIMES : [...BASE_TIMES, current].sort()
  return ['', ...times]
}

const EMPTY_LABEL = '시각 없음'
/** 목록을 처음 열 때, 값이 없으면 업무 마감에 흔한 18:00 근처를 보여 줘요. */
const DEFAULT_ACTIVE_TIME = '18:00'

export interface TimeSelectProps {
  id: string
  value: string
  onChange: (value: string) => void
  'aria-describedby'?: string
  className?: string
}

/**
 * 시각 고르기 — 브라우저 기본 select는 하이라이트가 OS 색(파랑)이라
 * 디자인 토큰(brand)으로 칠한 목록을 직접 그려요.
 */
export function TimeSelect({ id, value, onChange, className, ...rest }: TimeSelectProps) {
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const options = getTimeOptions(value)
  const optionId = (index: number) => `${listId}-${index}`

  function openList() {
    const current = options.indexOf(value || DEFAULT_ACTIVE_TIME)
    setActiveIndex(Math.max(current, 0))
    setOpen(true)
  }

  function closeList(focusButton = true) {
    setOpen(false)
    if (focusButton) buttonRef.current?.focus()
  }

  function pick(index: number) {
    onChange(options[index])
    closeList()
  }

  // 열리면 목록으로 포커스, 바깥을 누르면 닫기
  useEffect(() => {
    if (!open) return
    listRef.current?.focus()
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  // 키보드로 옮긴 항목이 보이도록 스크롤
  useEffect(() => {
    if (!open) return
    document.getElementById(`${listId}-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex, listId])

  function handleButtonKeyDown(event: KeyboardEvent) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      openList()
    }
  }

  function handleListKeyDown(event: KeyboardEvent) {
    const last = options.length - 1
    const moves: Record<string, number> = {
      ArrowDown: Math.min(activeIndex + 1, last),
      ArrowUp: Math.max(activeIndex - 1, 0),
      PageDown: Math.min(activeIndex + 6, last),
      PageUp: Math.max(activeIndex - 6, 0),
      Home: 0,
      End: last,
    }
    if (event.key in moves) {
      event.preventDefault()
      setActiveIndex(moves[event.key])
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      pick(activeIndex)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      closeList()
    } else if (event.key === 'Tab') {
      closeList(false)
    }
  }

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-describedby={rest['aria-describedby']}
        onClick={() => (open ? closeList() : openList())}
        onKeyDown={handleButtonKeyDown}
        className={cn(
          'flex h-11 w-full items-center justify-between gap-1 rounded-md border-[1.5px] bg-surface pr-2.5 pl-3.5 type-body-15 transition-shadow outline-none',
          'focus-visible:border-brand focus-visible:shadow-[0_0_0_3px_rgb(13_127_108_/_0.15)]',
          open ? 'border-brand shadow-[0_0_0_3px_rgb(13_127_108_/_0.15)]' : 'border-line',
          value ? 'text-ink' : 'text-ink-3',
        )}
      >
        <span className="truncate">{value || EMPTY_LABEL}</span>
        <ChevronDown
          aria-hidden
          className={cn('size-4 shrink-0 text-ink-2 transition-transform', open && 'rotate-180')}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={id}
          aria-activedescendant={optionId(activeIndex)}
          onKeyDown={handleListKeyDown}
          className="absolute top-full right-0 left-0 z-10 mt-1 max-h-52 overflow-y-auto rounded-md border border-line bg-surface py-1 shadow-[0_8px_24px_rgb(22_38_35_/_0.12)] outline-none"
        >
          {options.map((time, index) => {
            const selected = time === value
            return (
              <li
                key={time || 'none'}
                id={optionId(index)}
                role="option"
                aria-selected={selected}
                onPointerMove={() => setActiveIndex(index)}
                onClick={() => pick(index)}
                className={cn(
                  'flex cursor-pointer items-center justify-between px-3 py-2 type-body-14',
                  index === activeIndex && 'bg-brand-soft',
                  selected ? 'font-semibold text-brand' : time ? 'text-ink' : 'text-ink-2',
                )}
              >
                {time || EMPTY_LABEL}
                {selected && <Check aria-hidden className="size-4 shrink-0" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
