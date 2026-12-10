import type { BadgeTone } from '@/components/ui'
import type { MemberFilter, MemberStatus } from '@/types/adminMember'

export const PAGE_SIZE = 8

export const STATUS_LABEL: Record<MemberStatus, string> = {
  ACTIVE: '활성',
  SUSPENDED: '이용 정지',
}

export const STATUS_TONE: Record<MemberStatus, BadgeTone> = {
  ACTIVE: 'confirmed',
  SUSPENDED: 'failed',
}

export const FILTERS: { value: MemberFilter; label: string }[] = [
  { value: 'ALL', label: '전체' },
  { value: 'ACTIVE', label: STATUS_LABEL.ACTIVE },
  { value: 'SUSPENDED', label: STATUS_LABEL.SUSPENDED },
]

export const STATUS_OPTIONS: { status: MemberStatus; description: string }[] = [
  { status: 'ACTIVE', description: '다시 로그인할 수 있어요' },
  { status: 'SUSPENDED', description: '저장 즉시 로그인 차단' },
]

/** 첫 페이지, 마지막 페이지, 현재 페이지 주변을 표시해요. */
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
