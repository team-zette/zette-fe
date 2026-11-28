import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { AIBubble, Button } from '@/components/ui'
import { formatShortDate, formatTime } from '@/lib/format'
import type { ExtractedItem } from '@/types/analysis'
import { EvidencePanel } from './EvidencePanel'
import { ReviewItemList } from './ReviewItemList'
import { MOCK_RESULT, countByStatus, type ReviewFilter } from './reviewItems'

/** 기능 3.1 · 3.2 · Figma 「검토 화면 v1」 */
export function ReviewPage() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  // TODO: 분석 결과 API 연결 후 documentId 로 불러오고, 상태 변경도 서버에 저장
  const [items, setItems] = useState(MOCK_RESULT.items)
  const [filter, setFilter] = useState<ReviewFilter>('all')
  const [selectedId, setSelectedId] = useState(
    () =>
      MOCK_RESULT.items.find((item) => item.status === 'needs_review')?.id ??
      MOCK_RESULT.items[0]?.id,
  )

  const selectedItem = items.find((item) => item.id === selectedId)
  const counts = countByStatus(items)
  const remainingCount = counts.needs_review + counts.reconfirm
  const analyzedAt = MOCK_RESULT.analyzedAt

  function updateItem(id: string, patch: Partial<ExtractedItem>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  function handleEdit(item: ExtractedItem) {
    // 패널이 이 항목으로 바뀐 뒤에 입력창으로 포커스를 옮겨요.
    flushSync(() => setSelectedId(item.id))
    inputRef.current?.focus()
  }

  function handleRevert(item: ExtractedItem) {
    if (item.status === 'reconfirm') {
      // 다시 고친 값을 버리고 AI가 읽은 값으로 확정 상태를 되돌려요.
      updateItem(item.id, { status: 'confirmed', userValue: undefined })
    } else if (item.status === 'excluded') {
      updateItem(item.id, { status: 'needs_review' })
    }
  }

  function handlePanelConfirm(item: ExtractedItem, value: string) {
    updateItem(item.id, {
      status: 'confirmed',
      userValue: value === item.aiValue ? undefined : value,
    })
  }

  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-4 px-7 pt-[22px]">
        <PageHeader
          crumb={`내 문서 > ${MOCK_RESULT.shortTitle}`}
          title="공고를 이렇게 읽었어요"
          right={
            <p className="text-right type-caption text-ink-2">
              {MOCK_RESULT.fileName}
              <br />
              {formatShortDate(analyzedAt)} {formatTime(analyzedAt)} 분석
              {MOCK_RESULT.originalDeleted && ' · 원본 삭제됨'}
            </p>
          }
        />
        <AIBubble>
          항목 {items.length}개를 찾았어요.{' '}
          {counts.needs_review > 0 && `검토 필요 ${counts.needs_review}개를 먼저 봐 주세요. `}
          <strong>확정한 항목만</strong> 체크리스트와 일정에 들어가요.
        </AIBubble>

        <ReviewItemList
          items={items}
          counts={counts}
          filter={filter}
          onFilterChange={setFilter}
          selectedId={selectedId}
          onSelect={(item) => setSelectedId(item.id)}
          onEdit={handleEdit}
          onConfirm={(item) => updateItem(item.id, { status: 'confirmed' })}
          onExclude={(item) => updateItem(item.id, { status: 'excluded' })}
          onRevert={handleRevert}
        />

        <footer className="flex items-center justify-between gap-4 pb-[22px]">
          <div className="min-w-0">
            <p className="type-body-13 text-ink-2">
              확정 {counts.confirmed} · 남은 항목 {remainingCount} · 제외 {counts.excluded}
            </p>
            <p className="type-caption text-ink-2">
              확정하지 않은 항목은 체크리스트·일정에 들어가지 않아요.
            </p>
          </div>
          {/* TODO: 체크리스트·일정 생성 API 연결 */}
          <Button
            size="lg"
            disabled={counts.confirmed === 0}
            onClick={() => navigate('/checklists')}
          >
            확정한 {counts.confirmed}개로 할 일·일정 만들기
          </Button>
        </footer>
      </div>

      {selectedItem && (
        <EvidencePanel
          // 다른 항목을 고르거나 값·상태가 바뀌면 입력값을 새로 채워요.
          key={`${selectedItem.id}-${selectedItem.status}-${selectedItem.userValue ?? ''}`}
          item={selectedItem}
          inputRef={inputRef}
          onConfirm={(value) => handlePanelConfirm(selectedItem, value)}
          onExclude={() => updateItem(selectedItem.id, { status: 'excluded' })}
        />
      )}
    </>
  )
}
