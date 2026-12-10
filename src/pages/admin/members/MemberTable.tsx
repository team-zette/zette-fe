import { Badge } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatFullDate } from '@/lib/format'
import type { AdminMember, MemberStatus } from '@/types/adminMember'
import { STATUS_LABEL, STATUS_TONE } from './membersData'
import { StatusMenu } from './StatusMenu'

const TH = 'px-4 py-3.5 text-left font-normal type-body-13 text-ink-2'
const TD = 'px-4 py-3.5 type-body-14 text-ink'

export interface MemberTableProps {
  members: AdminMember[]
  onStatusChange: (member: AdminMember, status: MemberStatus) => void
}

export function MemberTable({ members, onStatusChange }: MemberTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl bg-surface">
      <table className="w-full min-w-[640px] table-fixed">
        <caption className="sr-only">회원 목록</caption>
        <colgroup>
          <col className="w-[14%]" />
          <col className="w-[34%]" />
          <col className="w-[18%]" />
          <col className="w-[16%]" />
          <col className="w-[18%]" />
        </colgroup>
        <thead className="border-b border-line">
          <tr>
            <th scope="col" className={TH}>
              회원 ID
            </th>
            <th scope="col" className={TH}>
              이메일
            </th>
            <th scope="col" className={TH}>
              가입일
            </th>
            <th scope="col" className={TH}>
              계정 상태
            </th>
            <th scope="col" className={cn(TH, 'text-right')}>
              관리
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {members.length === 0 && (
            <tr>
              <td colSpan={5} className="py-16 text-center type-body-14 text-ink-2">
                찾는 회원이 없어요.
              </td>
            </tr>
          )}
          {members.map((member, index) => (
            <tr
              key={member.userId}
              // 이용 정지 회원은 한눈에 보이게 배경을 살짝 깔아요.
              className={cn(member.status === 'SUSPENDED' && 'bg-surface-soft')}
            >
              <th scope="row" className={cn(TD, 'text-left font-normal text-ink-2')}>
                {member.userId}
              </th>
              <td className={cn(TD, 'break-all')}>{member.email ?? '—'}</td>
              <td className={TD}>{formatFullDate(member.createdAt)}</td>
              <td className={TD}>
                <Badge tone={STATUS_TONE[member.status]}>{STATUS_LABEL[member.status]}</Badge>
              </td>
              <td className={cn(TD, 'text-right')}>
                <StatusMenu
                  memberId={member.userId}
                  status={member.status}
                  onChange={(status) => onStatusChange(member, status)}
                  openUpward={index >= members.length - 2 && members.length > 4}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
