import { api } from '@/lib/api'
import type {
  AdminUserListResponse,
  MemberFilter,
  UpdateUserStatusRequest,
  UpdateUserStatusResponse,
} from '@/types/adminMember'
import type { AdminStatisticsResponse } from '@/types/adminStats'

export function getAdminStatistics(from: string, to: string, signal: AbortSignal) {
  const query = new URLSearchParams({ from, to })
  return api<AdminStatisticsResponse>(`/api/admin/statistics?${query}`, { signal })
}

export function getAdminUsers(
  page: number,
  size: number,
  filter: MemberFilter,
  email: string,
  signal: AbortSignal,
) {
  const query = new URLSearchParams({ page: String(page), size: String(size) })
  if (filter !== 'ALL') query.set('status', filter)
  if (email.trim()) query.set('email', email.trim())
  return api<AdminUserListResponse>(`/api/admin/users?${query}`, { signal })
}

export function updateAdminUserStatus(userId: number, request: UpdateUserStatusRequest) {
  return api<UpdateUserStatusResponse>(`/api/admin/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(request),
  })
}
