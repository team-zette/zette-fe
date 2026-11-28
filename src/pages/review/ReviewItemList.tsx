import { FilterChip } from '@/components/ui'
import type { ExtractedItem, ItemStatus } from '@/types/analysis'
import { ReviewRow } from './ReviewRow'
import { REVIEW_SECTIONS, STATUS_LABEL, STATUS_ORDER, type ReviewFilter } from './reviewItems'

export interface ReviewItemListProps {
  items: ExtractedItem[]
  counts: Record<ItemStatus, number>
  filter: ReviewFilter
  onFilterChange: (filter: ReviewFilter) => void
  selectedId: string | undefined
  onSelect: (item: ExtractedItem) => void
  onEdit: (item: ExtractedItem) => void
  onConfirm: (item: ExtractedItem) => void
  onExclude: (item: ExtractedItem) => void
  onRevert: (item: ExtractedItem) => void
}

export function ReviewItemList({
  items,
  counts,
  filter,
  onFilterChange,
  selectedId,
  onSelect,
  onEdit,
  onConfirm,
  onExclude,
  onRevert,
}: ReviewItemListProps) {
  const visibleItems = filter === 'all' ? items : items.filter((item) => item.status === filter)
  const sections = REVIEW_SECTIONS.map((section) => ({
    ...section,
    items: visibleItems.filter((item) => section.fields.includes(item.field)),
  })).filter((section) => section.items.length > 0)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto">
      <div role="group" aria-label="상태로 거르기" className="flex flex-wrap gap-2">
        <FilterChip selected={filter === 'all'} onClick={() => onFilterChange('all')}>
          전체 {items.length}
        </FilterChip>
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

      {sections.length === 0 && (
        <p className="py-10 text-center type-body-14 text-ink-2">해당하는 항목이 없어요.</p>
      )}

      {sections.map((section) => (
        <section key={section.title}>
          <h2 className="type-heading-17 text-ink">{section.title}</h2>
          <ul className="mt-1.5 divide-y divide-line overflow-hidden rounded-xl bg-surface">
            {section.items.map((item) => (
              <ReviewRow
                key={item.id}
                item={item}
                selected={item.id === selectedId}
                onSelect={() => onSelect(item)}
                onEdit={() => onEdit(item)}
                onConfirm={() => onConfirm(item)}
                onExclude={() => onExclude(item)}
                onRevert={() => onRevert(item)}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
