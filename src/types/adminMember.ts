/**
 * ⚠️ 가정한 형식 — 관리자 회원 API 가 아직 없어서 화면 기준으로 정했어요.
 * API 가 나오면 실제 응답에 맞춰 고쳐 주세요.
 */

export type MemberStatus = 'ACTIVE' | 'SUSPENDED' | 'WITHDRAWN'

export type MemberFilter = 'ALL' | MemberStatus

export interface AdminMember {
  /** 화면에 보이는 회원 ID (예: U-10482) */
  memberId: string
  /** Google 계정 — 화면에서는 앞 두 글자만 보여 줘요. */
  email: string
  joinedAt: string
  status: MemberStatus
  /** 상태를 바꾼 적 없으면 null */
  statusChangedAt: string | null
}

export interface AdminMemberCounts {
  all: number
  active: number
  suspended: number
  withdrawn: number
}
