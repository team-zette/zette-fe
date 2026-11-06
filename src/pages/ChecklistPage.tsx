import { useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ChecklistRow } from '@/components/checklist/ChecklistRow'
import { ProgressRing } from '@/components/checklist/ProgressRing'
import { formatPeriod } from '@/lib/format'
import { SquareCheck } from 'lucide-react'


/** 기능 4.1 · Figma 「체크리스트 화면 v1」 */
type Group = 'documents' | 'todo'

interface Item {
  id: string
  group: Group
  title: string
  source: string
  done: boolean
}

// 화면 확인용 기준 시각 (서버 연동 전 임시값)
const now = '2026-09-30T10:00:00+09:00'

const initialItems: Item[] = [
  {
    id: 'd1',
    group: 'documents',
    title: '주민등록등본 발급',
    source: '분석 결과 · 제출 서류',
    done: true,
  },
  {
    id: 'd2',
    group: 'documents',
    title: '임대차계약서 사본 준비',
    source: '분석 결과 · 제출 서류',
    done: true,
  },
  {
    id: 'd3',
    group: 'documents',
    title: '신청서(서식 1) 작성',
    source: '분석 결과 · 제출 서류',
    done: false,
  },
  {
    id: 't1',
    group: 'todo',
    title: '○○시 청년포털에서 온라인 신청',
    source: `분석 결과 · 신청 방법 · ${formatPeriod(
      '2026-10-05T09:00:00+09:00',
      '2026-10-16T18:00:00+09:00',
      now,
    )}`,
    done: false,
  },
  {
    id: 't2',
    group: 'todo',
    title: '소득 증빙 서류 준비',
    source: '분석 결과 · 해야 할 일',
    done: false,
  },
]

const groups: { key: Group; title: string }[] = [
  { key: 'documents', title: '제출 서류' },
  { key: 'todo', title: '해야 할 일' },
]

type RowMode = { id: string; kind: 'edit' | 'delete' } | null

export function ChecklistPage() {
  const [items, setItems] = useState(initialItems)
  const [mode, setMode] = useState<RowMode>(null)

  const doneCount = items.filter((i) => i.done).length
  const total = items.length

  const toggle = (id: string, done: boolean) =>
    setItems((prev) => prev.map((d) => (d.id === id ? { ...d, done } : d)))

  const save = (id: string, title: string) => {
    setItems((prev) => prev.map((d) => (d.id === id ? { ...d, title } : d)))
    setMode(null)
  }

  const remove = (id: string) => {
    setItems((prev) => prev.filter((d) => d.id !== id))
    setMode(null)
  }

  return (
    <>
      <aside className="flex w-[290px] shrink-0 flex-col gap-1.5 bg-surface-soft px-[18px] py-[26px]">
        <h2 className="px-2 pb-2 type-heading-17">내 체크리스트</h2>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-4 px-7 pt-[22px]">
        <div className="flex items-start justify-between gap-4">

          <PageHeader
            crumb="체크리스트 > 청년 월세 지원 모집 공고"
            title="월세 지원, 이렇게 준비해요"
          />
          <div className="flex shrink-0 items-center gap-3 rounded-xl bg-brand px-4 py-2.5">
            <ProgressRing value={total ? (doneCount / total) * 100 : 0} />
            <div className="flex flex-col text-right text-surface">
              <p className="type-heading-17">
                {doneCount} / {total} 완료
              </p>
              <p className="type-caption">마감까지 16일</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-md bg-surface px-3.5 py-2.5">
        <SquareCheck aria-hidden className="size-4 shrink-0 text-brand" />
        <p className="min-w-0 flex-1 type-body-13 text-ink-2">
          9.30 확정한 분석 결과로 만든 목록이에요. 같은 결과로 다시 만들면 이 목록이
          열려요.
        </p>
      </div>
        {groups.map((g) => {
          const rows = items.filter((i) => i.group === g.key)
          if (rows.length === 0) return null
          return (
            <section key={g.key} className="flex flex-col gap-1.5">
              <h3 className="type-heading-17 text-ink">{g.title}</h3>
              <div className="flex flex-col gap-px overflow-hidden rounded-xl bg-line">
                {rows.map((d) => (
                  <ChecklistRow
                    key={d.id}
                    title={d.title}
                    source={d.source}
                    done={d.done}
                    editing={mode?.id === d.id && mode.kind === 'edit'}
                    deleting={mode?.id === d.id && mode.kind === 'delete'}
                    onToggle={(done) => toggle(d.id, done)}
                    onEdit={() => setMode({ id: d.id, kind: 'edit' })}
                    onDelete={() => setMode({ id: d.id, kind: 'delete' })}
                    onSave={(title) => save(d.id, title)}
                    onCancel={() => setMode(null)}
                    onConfirmDelete={() => remove(d.id)}
                  />
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </>
  )
}