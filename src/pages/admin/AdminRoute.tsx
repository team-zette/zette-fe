import { Outlet } from 'react-router'
import { useAuth } from '@/lib/auth/useAuth'
import { AdminForbidden } from './AdminRequestError'

export function AdminRoute() {
  const { user } = useAuth()
  if (user?.role === 'ADMIN') return <Outlet />

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas">
      <AdminForbidden />
    </main>
  )
}
