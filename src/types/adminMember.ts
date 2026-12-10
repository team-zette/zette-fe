export type MemberStatus = 'ACTIVE' | 'SUSPENDED'

export type MemberFilter = 'ALL' | MemberStatus

export interface AdminMember {
  userId: number
  email: string | null
  status: MemberStatus
  createdAt: string
}

export interface AdminUserListResponse {
  items: AdminMember[]
  page: number
  size: number
  totalElements: number
  statusCounts: { active: number; suspended: number }
}

export interface UpdateUserStatusRequest {
  status: MemberStatus
  reason: string
}

export interface UpdateUserStatusResponse {
  userId: number
  status: MemberStatus
  updatedAt: string
}
