import { PageHeader } from '@/components/layout/PageHeader'
import { Placeholder } from '@/components/layout/Placeholder'

/** 내 문서 목록 — 아직 Figma 화면 없음 (업로드 화면의 '최근 문서' 패턴을 넓힌 형태로 예정) */
export function DocumentsPage() {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4 px-7 py-[22px]">
      <PageHeader crumb="내 문서" title="내 문서" />
      <Placeholder figmaFrame="미정" featureIds="—" />
    </div>
  )
}
