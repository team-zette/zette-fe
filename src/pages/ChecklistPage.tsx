import { useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ChecklistRow } from '@/components/checklist/ChecklistRow'

/** 기능 4.1 · Figma 「체크리스트 화면 v1」 */
const initialDocs = [
  { id: 'd1', title: '주민등록등본 발급', done: true },
  { id: 'd2', title: '임대차계약서 사본 준비', done: true },
  { id: 'd3', title: '신청서(서식 1) 작성', done: false },
]

export function ChecklistPage() {
  const [docs, setDocs] = useState(initialDocs)
  const [editingId, setEditingId] = useState<string | null>(null)

  const toggle = (id: string, done: boolean) =>
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, done } : d)))

  const save = (id: string, title: string) => {
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, title } : d)))
    setEditingId(null)
  }

  return (
    <>
      <aside className="flex w-[290px] shrink-0 flex-col gap-1.5 bg-surface-soft px-[18px] py-[26px]">
        <h2 className="px-2 pb-2 type-heading-17">내 체크리스트</h2>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-4 px-7 pt-[22px]">
        <PageHeader
          crumb="체크리스트 > 청년 월세 지원 모집 공고"
          title="월세 지원, 이렇게 준비해요"
        />

        <section className="flex flex-col gap-1.5">
          <h3 className="type-heading-17 text-ink">제출 서류</h3>
          <div className="flex flex-col gap-px overflow-hidden rounded-xl bg-line">
            {docs.map((d) => (
              <ChecklistRow
                key={d.id}
                title={d.title}
                source="분석 결과 · 제출 서류"
                done={d.done}
                editing={editingId === d.id}
                onToggle={(done) => toggle(d.id, done)}
                onEdit={() => setEditingId(d.id)}
                onSave={(title) => save(d.id, title)}
                onCancel={() => setEditingId(null)}
              />
            ))}
          </div>
        </section>
      </div>
    </>
  )
}