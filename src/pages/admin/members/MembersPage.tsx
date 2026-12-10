import { useCallback, useEffect, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, FilterChip, Input } from '@/components/ui'
import { getAdminUsers } from '@/lib/adminApi'
import { formatNumber } from '@/lib/format'
import type { AdminMember, MemberFilter, MemberStatus } from '@/types/adminMember'
import { AdminRequestError } from '../AdminRequestError'
import { useAdminQuery } from '../useAdminQuery'
import { MemberTable } from './MemberTable'
import { FILTERS, PAGE_SIZE, STATUS_LABEL } from './membersData'
import { Pagination } from './Pagination'
import { StatusChangeDialog } from './StatusChangeDialog'
import { StatusToast } from './StatusToast'

export function MembersPage() {
  const [filter, setFilter] = useState<MemberFilter>('ALL')
  const [email, setEmail] = useState('')
  const [page, setPage] = useState(1)
  const [change, setChange] = useState<{ member: AdminMember; status: MemberStatus } | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])
  const load = useCallback(
    (signal: AbortSignal) => getAdminUsers(page - 1, PAGE_SIZE, filter, email, signal),
    [page, filter, email],
  )
  const { state, reload } = useAdminQuery(load)
  const data = state.status === 'success' ? state.data : null
  const totalPages = data ? Math.max(1, Math.ceil(data.totalElements / data.size)) : 1
  const outOfRange = data !== null && data.page >= totalPages

  useEffect(() => {
    if (outOfRange) setPage(totalPages)
  }, [outOfRange, totalPages])

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto px-7 py-[26px]">
      <PageHeader crumb="관리자 > 회원 관리" title="회원 관리" />

      <label className="flex w-full max-w-xs flex-col gap-1 type-body-14 text-ink">
        이메일 검색
        <Input
          type="search"
          value={email}
          onChange={(event) => {
            setEmail(event.currentTarget.value)
            setPage(1)
          }}
        />
      </label>

      <div role="group" aria-label="상태로 거르기" className="flex flex-wrap gap-2">
        {FILTERS.map(({ value, label }) => (
          <FilterChip
            key={value}
            selected={filter === value}
            onClick={() => {
              setFilter(value)
              setPage(1)
            }}
          >
            {label}
          </FilterChip>
        ))}
      </div>
      {data?.statusCounts && (
        <p className="type-body-13 text-ink-2">
          전체 회원 상태 · {STATUS_LABEL.ACTIVE} {formatNumber(data.statusCounts.active)}명 ·{' '}
          {STATUS_LABEL.SUSPENDED}{' '}
          {formatNumber(data.statusCounts.suspended)}명
        </p>
      )}

      {(state.status === 'loading' || outOfRange) && (
        <Card className="px-5 py-8">
          <p role="status">회원 목록을 불러오고 있어요.</p>
        </Card>
      )}
      {state.status === 'error' && (
        <AdminRequestError
          error={state.error}
          message="회원 목록을 불러오지 못했어요."
          onRetry={reload}
        />
      )}

      {data && !outOfRange && (
        <>
          <MemberTable
            members={data.items}
            onStatusChange={(member, status) => {
              setChange({ member, status })
            }}
          />
          <div className="flex items-center justify-between gap-4">
            <p className="type-body-13 text-ink-2">
              현재 조건에 맞는 회원{' '}
              {data.items.length === 0
                ? '0명'
                : `${data.page * data.size + 1}–${data.page * data.size + data.items.length} / ${formatNumber(data.totalElements)}명`}
            </p>
            <Pagination page={data.page + 1} totalPages={totalPages} onChange={setPage} />
          </div>
        </>
      )}

      {change && state.status !== 'error' && (
        <StatusChangeDialog
          {...change}
          onClose={() => setChange(null)}
          onSaved={(updated) => {
            setChange(null)
            setToast(
              `회원 ${updated.userId}의 상태를 '${STATUS_LABEL[updated.status]}'로 바꿨어요.`,
            )
            reload()
          }}
          onForbidden={reload}
        />
      )}

      <StatusToast message={toast} onClose={closeToast} />
    </div>
  )
}
