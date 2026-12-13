import { FilterChip } from '@/components/ui'
import { ChevronDown } from 'lucide-react'
import type { AnalysisFieldKey } from '@/types/analysis'
import { ReviewRow } from './ReviewRow'
import { ReviewDocumentGroup } from './ReviewDocumentGroup'
import { groupReviewDocuments } from './reviewDocuments'
import { summarizedSchedule } from './reviewScheduleSummary'
import {
  FIELD_LABEL,
  FIELD_ORDER,
  STATUS_LABEL,
  STATUS_ORDER,
  getReviewStatus,
  type ReviewFilter,
  type ReviewItem,
  type ReviewStatus,
} from './reviewItems'

export interface ReviewItemListProps {
  items: ReviewItem[]
  allItems: ReviewItem[]
  openedFields: ReadonlySet<AnalysisFieldKey>
  onToggleField: (field: AnalysisFieldKey) => void
  counts: Record<ReviewStatus, number>
  filter: ReviewFilter
  onFilterChange: (filter: ReviewFilter) => void
  selectedId: number | undefined
  pendingIds: ReadonlySet<number>
  onSelect: (item: ReviewItem) => void
  onEdit: (item: ReviewItem) => void
  onConfirm: (item: ReviewItem) => void
  onExclude: (item: ReviewItem) => void
  onRevert: (item: ReviewItem) => void
}

export function ReviewItemList({
  items,
  allItems,
  openedFields,
  onToggleField,
  counts,
  filter,
  onFilterChange,
  selectedId,
  pendingIds,
  onSelect,
  onEdit,
  onConfirm,
  onExclude,
  onRevert,
}: ReviewItemListProps) {
  const sections = FIELD_ORDER.map((field) => ({
    field,
    total: allItems.filter((item) => item.field === field).length,
    reviewCount: allItems.filter(
      (item) => item.field === field && getReviewStatus(item) === 'needs_review',
    ).length,
    items: items.filter((item) => item.field === field),
  }))
  const renderDocumentRow = (item: ReviewItem, legacy = false, commonDocumentCondition?: string) => (
    <ReviewRow key={item.itemId} item={item} selected={item.itemId === selectedId}
      pending={pendingIds.has(item.itemId)} documentLayout={!legacy} commonDocumentCondition={commonDocumentCondition}
      onSelect={() => onSelect(item)} onEdit={() => onEdit(item)} onConfirm={() => onConfirm(item)}
      onExclude={() => onExclude(item)} onRevert={() => onRevert(item)} />
  )

  return (
    <div
      id="review-item-list"
      tabIndex={-1}
      className="flex min-h-0 min-w-0 flex-col gap-5 xl:overflow-y-auto xl:pr-2"
    >
      <div
        role="group"
        aria-label="상태로 거르기"
        className="flex flex-wrap gap-2 bg-canvas py-1 xl:sticky xl:top-0 xl:z-10"
      >
        <FilterChip selected={filter === 'all'} onClick={() => onFilterChange('all')}>
          전체 {allItems.length}
        </FilterChip>
        {filter === 'attention' && (
          <FilterChip selected onClick={() => onFilterChange('attention')}>
            검토·재확정 {counts.needs_review + counts.reconfirm}
          </FilterChip>
        )}
        {STATUS_ORDER.map((status) => (
          <FilterChip
            key={status}
            selected={filter === status}
            onClick={() => onFilterChange(status)}
          >
            {STATUS_LABEL[status]} {counts[status]}
          </FilterChip>
        ))}
      </div>

      {items.length === 0 && (
        <p className="py-10 text-center type-body-14 text-ink-2">해당하는 항목이 없어요.</p>
      )}

      <div className="divide-y divide-line border-y border-line">
        {sections.map((section) => {
          const isOpen = openedFields.has(section.field)
          const coincidentDeadlines = section.field === 'finalDeadlines' &&
            summarizedSchedule(allItems.filter((item) => item.field === section.field && !item.excluded), 'deadline')?.sharedValue
          return (
            <section key={section.field}>
              <h2>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`review-${section.field}`}
                  onClick={() => onToggleField(section.field)}
                  className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-1 py-4 text-left text-ink focus-visible:outline-2 focus-visible:outline-brand"
                >
                  <span className="flex-1 type-heading-17">{FIELD_LABEL[section.field]}</span>
                  <span className="type-caption text-ink-2">{section.total}개</span>
                  {section.reviewCount > 0 && (
                    <span className="type-caption text-review-ink">
                      검토 필요 {section.reviewCount}
                    </span>
                  )}
                  <ChevronDown aria-hidden className={isOpen ? 'size-4 rotate-180' : 'size-4'} />
                </button>
              </h2>
              <div id={`review-${section.field}`} hidden={!isOpen}>
                {isOpen && coincidentDeadlines && (
                  <p className="mb-2 type-body-13 text-ink-2">
                    마감일이 같은 항목이 있어요. 같은 신청 건인지 원문을 확인하고, 중복이면 필요 없는 항목을 제외해 주세요.
                  </p>
                )}
                {isOpen &&
                  (section.items.length === 0 ? (
                    <p className="px-1 pb-4 type-body-14 text-ink-2">해당하는 항목이 없어요.</p>
                  ) : (
                    <ul className="mb-3 divide-y divide-line rounded-xl bg-surface">
                      {section.field === 'requiredDocuments'
                        ? groupReviewDocuments(section.items, allItems.filter((item) => item.field === section.field))
                          .map((entry) => 'group' in entry
                            ? <ReviewDocumentGroup key={`documents-${entry.group.id}`} group={entry.group} renderRow={renderDocumentRow} />
                            : renderDocumentRow(entry.item, entry.legacy))
                        : section.items.map((item) => (
                        <ReviewRow
                          key={item.itemId}
                          item={item}
                          selected={item.itemId === selectedId}
                          pending={pendingIds.has(item.itemId)}
                          onSelect={() => onSelect(item)}
                          onEdit={() => onEdit(item)}
                          onConfirm={() => onConfirm(item)}
                          onExclude={() => onExclude(item)}
                          onRevert={() => onRevert(item)}
                        />
                        ))}
                    </ul>
                  ))}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
