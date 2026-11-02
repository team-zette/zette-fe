import type { LucideIcon } from 'lucide-react'
import { Calendar, ChartColumn, FileText, LogOut, SquareCheck, Upload, Users } from 'lucide-react'
import { NavLink } from 'react-router'
import { cn } from '@/lib/cn'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** 오른쪽 노란 배지 (예: '검토 1') */
  count?: string
}

const userNav: NavItem[] = [
  { to: '/upload', label: '문서 올리기', icon: Upload },
  { to: '/documents', label: '내 문서', icon: FileText },
  { to: '/checklists', label: '체크리스트', icon: SquareCheck },
  { to: '/schedule', label: '일정', icon: Calendar },
]

const adminNav: NavItem[] = [
  { to: '/admin/stats', label: '대시보드', icon: ChartColumn },
  { to: '/admin/members', label: '회원 관리', icon: Users },
]

export interface SidebarProps {
  variant?: 'user' | 'admin'
  /** 로그인한 사람 (이름 + 가린 이메일) */
  me?: { name: string; email: string }
  /** 메뉴 오른쪽 배지 숫자. 예: { '/documents': '검토 1' } */
  counts?: Record<string, string>
  onLogout?: () => void
}

/** 화면 공통 사이드바 (W 216 고정) */
export function Sidebar({ variant = 'user', me, counts = {}, onLogout }: SidebarProps) {
  const items = variant === 'admin' ? adminNav : userNav

  return (
    <aside className="flex w-[216px] shrink-0 flex-col gap-1 bg-ink px-3.5 py-[22px] text-on-dark">
      <div className="flex items-center gap-2.5 px-2 pb-[18px]">
        <span
          aria-hidden
          className="grid size-[34px] place-items-center rounded-[11px] bg-brand type-heading-17 text-surface"
        >
          제
        </span>
        <div>
          <p className="type-heading-20 leading-none">제때</p>
          <p className="mt-1 text-[10.5px] tracking-[0.08em] opacity-60">ZETTE</p>
        </div>
        {variant === 'admin' && (
          <span className="ml-auto rounded-md bg-review px-1.5 text-[10.5px] text-on-accent">
            관리자
          </span>
        )}
      </div>

      <nav aria-label={variant === 'admin' ? '관리자 메뉴' : '메뉴'} className="flex flex-col gap-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-md px-3 py-2.5 type-body-14 transition-colors',
                'focus-visible:outline-2 focus-visible:outline-review',
                isActive ? 'bg-on-dark-hover opacity-100' : 'opacity-70 hover:opacity-100',
              )
            }
          >
            <Icon aria-hidden className="size-[18px]" strokeWidth={2} />
            {label}
            {counts[to] && (
              <span className="ml-auto rounded-full bg-review px-1.5 type-caption text-on-accent">
                {counts[to]}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {me && (
        <div className="mt-auto flex items-center gap-2.5 border-t border-on-dark-hover px-2 pt-3 type-caption">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sidebar-raised">
            {me.name.slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="truncate">{me.name}</p>
            <p className="truncate opacity-60">{me.email}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="로그아웃"
            className="ml-auto rounded-sm p-1 opacity-60 hover:opacity-100"
          >
            <LogOut aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </aside>
  )
}
