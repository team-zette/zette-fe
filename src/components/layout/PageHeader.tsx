import type { ReactNode } from 'react'

/** 화면 위쪽 제목 줄: 작은 경로 + 큰 제목 + (선택) 오른쪽 요소 */
export interface PageHeaderProps {
  /** 예: '내 문서 > 청년 월세 지원 모집 공고' — › 기호는 글꼴에 없어서 > 를 써요 */
  crumb?: string
  title: string
  right?: ReactNode
}

export function PageHeader({ crumb, title, right }: PageHeaderProps) {
  return (
    <header className="flex items-end justify-between gap-4">
      <div className="min-w-0">
        {crumb && <p className="type-caption text-ink-2">{crumb}</p>}
        <h1 className="mt-1 type-heading-26 text-ink">{title}</h1>
      </div>
      {right}
    </header>
  )
}
