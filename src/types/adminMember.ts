export type MemberStatus = 'ACTIVE' | 'SUSPENDED'

export type MemberFilter = 'ALL' | MemberStatus

export interface AdminMember {
  userId: number
  status: MemberStatus
  createdAt: string
}

export interface AdminUserListResponse {
  items: AdminMember[]
  page: number
  size: number
  totalElements: number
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
