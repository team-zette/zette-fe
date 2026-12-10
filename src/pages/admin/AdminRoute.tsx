import { Outlet } from 'react-router'
import { getAdminUsers } from '@/lib/adminApi'
import { AdminRequestError } from './AdminRequestError'
import { useAdminQuery } from './useAdminQuery'

// /api/me에는 역할이 없어 활성 ADMIN을 검사하는 서버 API로 접근 권한을 확인해요.
function checkAdminAccess(signal: AbortSignal) {
  return getAdminUsers(0, 1, 'ALL', signal)
}

export function AdminRoute() {
  const { state, reload } = useAdminQuery(checkAdminAccess)
  if (state.status === 'success') return <Outlet />

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas">
      {state.status === 'loading' ? (
        <p role="status" className="type-body-14 text-ink-2">
          관리자 권한을 확인하고 있어요.
        </p>
      ) : (
        <AdminRequestError
          error={state.error}
          message="관리자 권한을 확인하지 못했어요."
          onRetry={reload}
        />
      )}
    </main>
  )
}
