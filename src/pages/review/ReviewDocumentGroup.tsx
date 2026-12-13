import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import type { ReviewItem } from './reviewItems'
import type { DocumentGroup } from './reviewDocuments'

interface Props {
  group: DocumentGroup
  renderRow: (item: ReviewItem, legacy?: boolean, commonCondition?: string) => ReactNode
}

export function ReviewDocumentGroup({ group, renderRow }: Props) {
  const [open, setOpen] = useState(group.reviewCount > 0)
  return (
    <li className="min-w-0">
      <details
        className="group min-w-0"
        open={open}
        onToggle={(event) => setOpen(event.currentTarget.open)}
      >
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 text-ink focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
          <ChevronDown aria-hidden className="size-4 shrink-0 group-open:rotate-180" />
          <span className="type-body-14 font-semibold">대체 서류</span>
          <span className="type-caption text-ink-2">서류 {group.count}개</span>
          <span className={group.reviewCount ? 'type-caption text-review-ink' : 'type-caption text-ink-2'}>
            검토 필요 {group.reviewCount}개
          </span>
          {group.bundles.length > 1 && (
            <span className="basis-full pl-6 type-caption text-ink-2">
              {group.operator === 'any_of' ? '아래 선택지 중 하나 이상 제출' : '아래 선택지 모두 제출'}
            </span>
          )}
        </summary>
        {group.commonCondition && (
          <p className="px-3 pb-2 type-body-13 wrap-anywhere whitespace-pre-wrap text-ink-2">
            공통 제출 조건: {group.commonCondition}
          </p>
        )}
        <div className="divide-y divide-line border-t border-line">
          {group.bundles.map((bundle, index) => (
            <div key={bundle.id} className="min-w-0">
              {(group.bundles.length > 1 || bundle.clauses.length > 1) && (
                <p className="px-3 pt-2 type-body-13 font-semibold wrap-anywhere text-ink">
                  {group.bundles.length > 1 && `선택지 ${index + 1}`}
                  {group.bundles.length > 1 && bundle.clauses.length > 1 && ' · '}
                  {bundle.clauses.length > 1 && (
                    bundle.operator === 'any_of' ? '아래 요건 중 하나 이상 충족' : '아래 요건 모두 충족'
                  )}
                </p>
              )}
              {bundle.clauses.map((clause, clauseIndex) => (
                <div key={clause.id} className="min-w-0">
                  {(bundle.clauses.length > 1 || clause.items.length > 1) && (
                    <p className="px-3 pt-1 type-caption wrap-anywhere text-ink-2">
                      {bundle.clauses.length > 1 && `요건 ${clauseIndex + 1}`}
                      {bundle.clauses.length > 1 && clause.items.length > 1 && ' · '}
                      {clause.items.length > 1 && (
                        clause.operator === 'any_of' ? '아래 서류 중 하나 이상 제출' : '아래 서류 모두 제출'
                      )}
                    </p>
                  )}
                  <ul className="divide-y divide-line">
                    {clause.items.map((item) => renderRow(item, false, group.commonCondition))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>
      </details>
    </li>
  )
}
