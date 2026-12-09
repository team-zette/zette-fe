import { Navigate, Outlet, useLocation } from 'react-router'
import { Button } from '@/components/ui'
import { useAuth } from './useAuth'

export function ProtectedRoute() {
  const { status, error, refreshUser } = useAuth()
  const location = useLocation()
  /** Google OAuth 인증 실패 시 오류 정보 유지 */
  if (
    location.pathname === '/' &&
    new URLSearchParams(location.search).get('error') === 'GOOGLE_AUTH_FAILED'
  ) {
    return <Navigate to="/login?error=GOOGLE_AUTH_FAILED" replace />
  }
  /** 로그인 상태 확인 중 */
  if (status === 'loading') {
    return (
      <main
        role="status"
        aria-live="polite"
        className="flex min-h-screen items-center justify-center bg-canvas"
      >
        <p className="type-body-14 text-ink-2">로그인 정보를 확인하고 있어요.</p>
      </main>
    )
  }

  /** 로그인하지 않은 사용자 */
  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace />
  }

  /** 인증 정보 조회 실패 */
  if (status === 'error') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="flex max-w-[400px] flex-col items-center gap-4 px-6 text-center">
          <h1 className="type-heading-20 text-ink">로그인 정보를 확인하지 못했어요.</h1>

          <p role="alert" className="type-body-14 text-ink-2">
            {error ?? '잠시 후 다시 시도해 주세요.'}
          </p>

          <Button variant="outline" onClick={() => void refreshUser()}>
            다시 시도
          </Button>
        </div>
      </main>
    )
  }

  /** 인증된 사용자만 하위 페이지 접근 허용 */
  return <Outlet />
}
