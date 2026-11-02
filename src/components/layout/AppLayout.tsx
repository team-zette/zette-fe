import { Outlet } from 'react-router'
import { Sidebar } from './Sidebar'

/**
 * 로그인 후 화면 공통 틀: 사이드바(216) + 본문
 * 본문 영역 안의 배치(오른쪽 패널 등)는 각 페이지에서 정해요.
 */
export function AppLayout({ variant = 'user' }: { variant?: 'user' | 'admin' }) {
  // TODO: 로그인 사용자 정보는 인증 API 연결 후 교체
  const me =
    variant === 'admin'
      ? { name: '운영 관리자', email: 'admin' }
      : { name: '김하늘', email: 'ha***@gmail.com' }

  return (
    <div className="flex h-full min-h-[640px]">
      <Sidebar
        variant={variant}
        me={me}
        counts={variant === 'user' ? { '/documents': '검토 1' } : undefined}
      />
      <main className="flex min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  )
}
