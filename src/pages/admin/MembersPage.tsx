import { PageHeader } from '@/components/layout/PageHeader'
import { Placeholder } from '@/components/layout/Placeholder'

/** 기능 5.1 · 지금은 Figma 「참고용 (옛 시안)」 참고 */
export function MembersPage() {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 px-7 py-[26px]">
      <PageHeader crumb="관리자 > 회원 관리" title="회원 관리" />
      <Placeholder figmaFrame="참고용 (옛 시안) · 관리자 회원 관리" featureIds="5.1" />
    </div>
  )
}
