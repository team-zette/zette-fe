import { PageHeader } from '@/components/layout/PageHeader'
import { Placeholder } from '@/components/layout/Placeholder'

/** 기능 5.2 · 지금은 Figma 「참고용 (옛 시안)」 참고 */
export function StatsPage() {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 px-7 py-6">
      <PageHeader crumb="관리자 > 대시보드" title="이용·분석 통계" />
      <Placeholder figmaFrame="참고용 (옛 시안) · 관리자 대시보드" featureIds="5.2" />
    </div>
  )
}
