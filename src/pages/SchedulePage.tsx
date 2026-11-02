import { PageHeader } from '@/components/layout/PageHeader'
import { Placeholder } from '@/components/layout/Placeholder'

/** 기능 4.2 · 4.3 — 캘린더 연동 방식(Google / 톡캘린더) 결정 후 진행. 지금은 옛 시안 참고 */
export function SchedulePage() {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 px-7 py-[22px]">
      <PageHeader crumb="일정" title="2026년 10월" />
      <Placeholder figmaFrame="참고용 (옛 시안) · 일정" featureIds="4.2 · 4.3" />
    </div>
  )
}
