import type { BadgeTone } from '@/components/ui'
import type {
  AdminMember,
  AdminMemberCounts,
  MemberFilter,
  MemberStatus,
} from '@/types/adminMember'

export const PAGE_SIZE = 8

export const STATUS_LABEL: Record<MemberStatus, string> = {
  ACTIVE: '활성',
  SUSPENDED: '이용 정지',
  WITHDRAWN: '탈퇴',
}

export const STATUS_TONE: Record<MemberStatus, BadgeTone> = {
  ACTIVE: 'confirmed',
  SUSPENDED: 'failed',
  WITHDRAWN: 'excluded',
}

export const FILTERS: { value: MemberFilter; label: string; countKey: keyof AdminMemberCounts }[] =
  [
    { value: 'ALL', label: '전체', countKey: 'all' },
    { value: 'ACTIVE', label: '활성', countKey: 'active' },
    { value: 'SUSPENDED', label: '이용 정지', countKey: 'suspended' },
    { value: 'WITHDRAWN', label: '탈퇴', countKey: 'withdrawn' },
  ]

/** 관리자가 고를 수 있는 상태 — 탈퇴는 회원이 직접 하는 거라 고를 수 없어요. */
export const STATUS_OPTIONS: { status: MemberStatus; description: string }[] = [
  { status: 'ACTIVE', description: '다시 로그인할 수 있어요' },
  { status: 'SUSPENDED', description: '저장 즉시 로그인 차단' },
]

export function getStatusChangedMessage(member: AdminMember, status: MemberStatus) {
  const base = `${member.memberId} 상태를 '${STATUS_LABEL[status]}'로 바꿨어요.`
  return status === 'SUSPENDED'
    ? `${base} 지금부터 로그인할 수 없어요.`
    : `${base} 다시 로그인할 수 있어요.`
}

export function countMembers(members: AdminMember[]): AdminMemberCounts {
  return {
    all: members.length,
    active: members.filter((m) => m.status === 'ACTIVE').length,
    suspended: members.filter((m) => m.status === 'SUSPENDED').length,
    withdrawn: members.filter((m) => m.status === 'WITHDRAWN').length,
  }
}

/** 회원 ID 또는 이메일 앞자리로 찾기 (대소문자 무시) */
export function filterMembers(members: AdminMember[], filter: MemberFilter, keyword: string) {
  const query = keyword.trim().toLowerCase()
  return members.filter(
    (member) =>
      (filter === 'ALL' || member.status === filter) &&
      (query === '' ||
        member.memberId.toLowerCase().includes(query) ||
        member.email.toLowerCase().startsWith(query)),
  )
}

/** 1 2 3 … 131 — 처음 · 끝 · 현재 앞뒤만 보여 줘요. (page 는 1부터) */
export function getPageItems(page: number, totalPages: number): (number | 'gap')[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1])
  if (page <= 3) [2, 3].forEach((p) => pages.add(p))
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)
  const items: (number | 'gap')[] = []
  sorted.forEach((p, index) => {
    if (index > 0 && p - sorted[index - 1] > 1) items.push('gap')
    items.push(p)
  })
  return items
}

// ── 목데이터 (TODO: 관리자 회원 API 연결 후 삭제) ─────────────────────

const PREFIXES = [
  'ha',
  'jk',
  'so',
  'mi',
  'yo',
  'dh',
  'ye',
  'bo',
  'su',
  'jw',
  'hy',
  'ki',
  'ea',
  'th',
]

function noise(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

function daysBefore(iso: string, days: number) {
  const date = new Date(`${iso}T09:00:00+09:00`)
  date.setDate(date.getDate() - days)
  return date.toISOString()
}

/** 시안과 같은 비율(활성 1,012 · 정지 21 · 탈퇴 13)로 1,046명을 만들어요. */
export function createMockMembers(): AdminMember[] {
  return Array.from({ length: 1046 }, (_, index) => {
    const status: MemberStatus =
      index % 50 === 2 ? 'SUSPENDED' : index % 80 === 4 && index < 1040 ? 'WITHDRAWN' : 'ACTIVE'
    const joinedAt = daysBefore('2026-08-14', Math.floor(index * 2.6))
    const prefix = PREFIXES[Math.floor(noise(index) * PREFIXES.length)]
    return {
      memberId: `U-${10482 - index * 5 - Math.floor(noise(index + 0.3) * 4)}`,
      email: `${prefix}${Math.floor(noise(index + 0.7) * 1000)}@gmail.com`,
      joinedAt,
      status,
      statusChangedAt:
        status === 'ACTIVE' ? null : daysBefore('2026-09-30', Math.floor(noise(index) * 30)),
    }
  })
}
