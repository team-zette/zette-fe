import { useCallback, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { FilterChip, Input } from '@/components/ui'
import { formatNumber } from '@/lib/format'
import type { AdminMember, MemberFilter, MemberStatus } from '@/types/adminMember'
import { MemberTable } from './MemberTable'
import {
  FILTERS,
  PAGE_SIZE,
  countMembers,
  createMockMembers,
  filterMembers,
  getStatusChangedMessage,
} from './membersData'
import { Pagination } from './Pagination'
import { StatusToast } from './StatusToast'

/** 기능 5.1 · Figma 「관리자 회원 관리」 */
export function MembersPage() {
  // TODO: 관리자 회원 API 연결 (목록 · 검색 · 상태 변경을 서버에서)
  const [members, setMembers] = useState(createMockMembers)
  const [filter, setFilter] = useState<MemberFilter>('ALL')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const counts = useMemo(() => countMembers(members), [members])
  const filtered = useMemo(
    () => filterMembers(members, filter, keyword),
    [members, filter, keyword],
  )
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const start = (currentPage - 1) * PAGE_SIZE
  const pageMembers = filtered.slice(start, start + PAGE_SIZE)

  function handleStatusChange(member: AdminMember, status: MemberStatus) {
    const changedAt = new Date().toISOString()
    setMembers((current) =>
      current.map((m) =>
        m.memberId === member.memberId ? { ...m, status, statusChangedAt: changedAt } : m,
      ),
    )
    setToast(getStatusChangedMessage(member, status))
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto px-7 py-[26px]">
      <PageHeader
        crumb="관리자 > 회원 관리"
        title="회원 관리"
        right={
          <div className="relative w-75 shrink-0">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-2"
            />
            <Input
              type="search"
              value={keyword}
              maxLength={100}
              onChange={(event) => {
                setKeyword(event.target.value)
                setPage(1)
              }}
              placeholder="회원 ID 또는 이메일 앞자리"
              aria-label="회원 ID 또는 이메일 앞자리로 찾기"
              className="pl-10"
            />
          </div>
        }
      />

      <div role="group" aria-label="상태로 거르기" className="flex flex-wrap gap-2">
        {FILTERS.map(({ value, label, countKey }) => (
          <FilterChip
            key={value}
            selected={filter === value}
            onClick={() => {
              setFilter(value)
              setPage(1)
            }}
          >
            {label} {formatNumber(counts[countKey])}
          </FilterChip>
        ))}
      </div>

      <MemberTable members={pageMembers} onStatusChange={handleStatusChange} />

      <div className="flex items-center justify-between gap-4">
        <p className="type-body-13 text-ink-2">
          {filtered.length === 0
            ? '0명'
            : `${start + 1}–${start + pageMembers.length} / ${formatNumber(filtered.length)}명`}
        </p>
        <Pagination page={currentPage} totalPages={totalPages} onChange={setPage} />
      </div>

      <StatusToast message={toast} onClose={closeToast} />
    </div>
  )
}
