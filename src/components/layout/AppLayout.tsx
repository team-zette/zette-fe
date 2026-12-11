import { useRef, useState } from 'react'
import { Outlet, useMatch } from 'react-router'
import { useAuth } from '@/lib/auth/useAuth'
import { cn } from '@/lib/cn'
import { Sidebar } from './Sidebar'
import { useReviewCount } from './useReviewCount'

/** 이메일 일부를 가려서 표시 */
function maskEmail(email: string): string {
  const atIndex = email.indexOf('@')

  if (atIndex < 1) return '***'

  const local = email.slice(0, atIndex)
  const domain = email.slice(atIndex + 1)

  return `${local.slice(0, 2)}***@${domain}`
}

/**
 * 로그인 후 화면 공통 틀: 사이드바(216) + 본문
 * 본문 영역 안의 배치는 각 페이지에서 정해요.
 */
export function AppLayout({ variant = 'user' }: { variant?: 'user' | 'admin' }) {
  const { user } = useAuth()
  if (variant === 'admin') {
    return (
      <div className="flex h-full min-h-[640px]">
        <Sidebar
          variant="admin"
          me={{
            name: user?.name ?? '운영 관리자',
            email: user?.email ? maskEmail(user.email) : '이메일 정보 없음',
          }}
        />
        <main className="flex min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    )
  }

  return <AuthenticatedLayout />
}

function AuthenticatedLayout() {
  const { user, logout } = useAuth()
  const isSchedule = useMatch('/schedule') !== null
  const isReview = useMatch('/documents/:documentId/review') !== null
  const [logoutError, setLogoutError] = useState<string | null>(null)
  const logoutLock = useRef(false)
  const reviewCount = useReviewCount()

  const me = user
    ? {
        name: user.name ?? '사용자',
        email: user.email ? maskEmail(user.email) : '이메일 정보 없음',
      }
    : undefined

  const handleLogout = async () => {
    if (logoutLock.current) return

    logoutLock.current = true
    setLogoutError(null)

    try {
      await logout()
    } catch {
      setLogoutError('로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      logoutLock.current = false
    }
  }

  return (
    <div className={cn('flex h-full', isSchedule ? 'min-h-0 overflow-hidden' : 'min-h-[640px]')}>
      <Sidebar
        variant="user"
        compactOnNarrow={isReview}
        me={me}
        counts={reviewCount ? { '/documents': `검토 ${reviewCount}` } : undefined}
        onLogout={() => void handleLogout()}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        {logoutError && (
          <div role="alert" className="bg-error-soft px-4 py-3 type-body-13 text-error">
            {logoutError}
          </div>
        )}

        <div className="flex min-h-0 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
