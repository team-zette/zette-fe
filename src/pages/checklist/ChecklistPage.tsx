import { useState } from 'react'
import { SquareCheck } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ChecklistRow } from './ChecklistRow'
import { ChecklistListItem } from './ChecklistListItem'
import { ProgressRing } from './ProgressRing'

/** 기능 4.1 · Figma 「체크리스트 화면 v1」 */

/* ─────────────────────────────────────────────
 * 타입
 * ───────────────────────────────────────────── */
type ChecklistGroup = 'documents' | 'todo'

interface ChecklistItem {
  id: string
  group: ChecklistGroup
  title: string
  source: string
  done: boolean
}

interface Checklist {
  id: string
  /** 왼쪽 목록 이름. 예: '청년 월세 지원' */
  title: string
  /** 경로 표시용 공고 이름 */
  noticeTitle: string
  /** 화면 제목 */
  headline: string
  /** 분석 결과 확정 시각 (ISO) */
  confirmedAt: string
  /** 신청 마감 시각 (ISO). 상시 모집이면 null */
  deadline: string | null
  items: ChecklistItem[]
}

type RowMode = { id: string; kind: 'edit' | 'delete' } | null

/* ─────────────────────────────────────────────
 * 임시 데이터 (서버 연동 전)
 * ───────────────────────────────────────────── */
const NOW = '2026-09-30T10:00:00+09:00'
const DOC = '분석 결과 · 제출 서류'
const TODO = '분석 결과 · 해야 할 일'

const initialLists: Checklist[] = [
  {
    id: 'l1',
    title: '청년 월세 지원',
    noticeTitle: '청년 월세 지원 모집 공고',
    headline: '월세 지원, 이렇게 준비해요',
    confirmedAt: '2026-09-30T09:40:00+09:00',
    deadline: '2026-10-16T18:00:00+09:00',
    items: [
      { id: 'd1', group: 'documents', title: '주민등록등본 발급', source: DOC, done: true },
      { id: 'd2', group: 'documents', title: '임대차계약서 사본 준비', source: DOC, done: true },
      { id: 'd3', group: 'documents', title: '신청서(서식 1) 작성', source: DOC, done: false },
      { id: 'd4', group: 'documents', title: '월세 이체 내역 3개월', source: DOC, done: false },
      {
        id: 't1',
        group: 'todo',
        title: '○○시 청년포털에서 온라인 신청',
        source: `분석 결과 · 신청 방법 · ${periodLabel(
          '2026-10-05T09:00:00+09:00',
          '2026-10-16T18:00:00+09:00',
        )}`,
        done: false,
      },
      { id: 't2', group: 'todo', title: '소득 증빙 서류 준비', source: TODO, done: false },
    ],
  },
  {
    id: 'l2',
    title: '국가장학금 2차',
    noticeTitle: '국가장학금 2차 신청 안내',
    headline: '국가장학금, 이렇게 준비해요',
    confirmedAt: '2026-09-28T14:00:00+09:00',
    deadline: '2026-10-28T18:00:00+09:00',
    items: [
      { id: 'l2-d1', group: 'documents', title: '가족관계증명서 발급', source: DOC, done: false },
      { id: 'l2-d2', group: 'documents', title: '재학증명서 발급', source: DOC, done: false },
      {
        id: 'l2-t1',
        group: 'todo',
        title: '한국장학재단 누리집에서 신청',
        source: TODO,
        done: false,
      },
      { id: 'l2-t2', group: 'todo', title: '가구원 정보제공 동의', source: TODO, done: false },
    ],
  },
  {
    id: 'l3',
    title: '청년 창업 바우처',
    noticeTitle: '청년 창업 바우처 모집 공고',
    headline: '창업 바우처, 이렇게 준비해요',
    confirmedAt: '2026-09-10T11:00:00+09:00',
    deadline: '2026-09-25T18:00:00+09:00',
    items: [
      { id: 'l3-d1', group: 'documents', title: '사업계획서 작성', source: DOC, done: true },
      { id: 'l3-d2', group: 'documents', title: '사업자등록증 사본', source: DOC, done: true },
      { id: 'l3-d3', group: 'documents', title: '신분증 사본', source: DOC, done: true },
      { id: 'l3-t1', group: 'todo', title: '온라인 신청서 제출', source: TODO, done: true },
      { id: 'l3-t2', group: 'todo', title: '접수 확인 문자 받기', source: TODO, done: true },
    ],
  },
]

const groups: { key: ChecklistGroup; title: string }[] = [
  { key: 'documents', title: '제출 서류' },
  { key: 'todo', title: '해야 할 일' },
]

/* ─────────────────────────────────────────────
 * 날짜·진행률 도우미
 * TODO: lib/format의 formatDDay·formatDate로 바꾸기
 * ───────────────────────────────────────────── */

/** 한국 시간 기준 'YYYY-MM-DD' */
function toKstDay(iso: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date(iso))
}

/** 날짜만 비교한 남은 일수 (마감일 당일 = 0) */
function daysUntil(target: string, now: string): number {
  return (Date.parse(toKstDay(target)) - Date.parse(toKstDay(now))) / 86_400_000
}

/** '10.16' */
function shortDate(iso: string): string {
  const [, m, d] = toKstDay(iso).split('-')
  return `${Number(m)}.${Number(d)}`
}

/** '10.5 – 10.16 18:00' (신청 기간 표기) */
function periodLabel(start: string, end: string): string {
  const endTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Seoul',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(end))
  return `${shortDate(start)} – ${shortDate(end)} ${endTime}`
}

/** 'D-16' · 'D-day' · 'D+3' */
function dDay(target: string, now: string): string {
  const n = daysUntil(target, now)
  if (n > 0) return `D-${n}`
  if (n === 0) return 'D-day'
  return `D+${-n}`
}

function getProgress(list: Checklist): { done: number; total: number } {
  const done = list.items.filter((i) => i.done).length
  return { done, total: list.items.length }
}

function listCaption(list: Checklist, now: string): string {
  const { done, total } = getProgress(list)
  if (total > 0 && done === total) return '모두 완료'
  if (!list.deadline) return '상시 모집'
  return `${dDay(list.deadline, now)} · ${shortDate(list.deadline)} 마감`
}

function deadlineLabel(deadline: string | null, now: string): string {
  if (!deadline) return '상시 모집'
  const n = daysUntil(deadline, now)
  if (n > 0) return `마감까지 ${n}일`
  if (n === 0) return '오늘 마감'
  return '마감됐어요'
}

/* ─────────────────────────────────────────────
 * 화면
 * ───────────────────────────────────────────── */
export function ChecklistPage() {
  const [lists, setLists] = useState<Checklist[]>(initialLists)
  const [selectedId, setSelectedId] = useState<string>(initialLists[0].id)
  const [mode, setMode] = useState<RowMode>(null)

  const selected = lists.find((l) => l.id === selectedId) ?? null

  /** 선택된 목록의 항목만 바꿔요 */
  const updateItems = (fn: (items: ChecklistItem[]) => ChecklistItem[]) =>
    setLists((prev) => prev.map((l) => (l.id === selectedId ? { ...l, items: fn(l.items) } : l)))

  const select = (id: string) => {
    setSelectedId(id)
    setMode(null) // 다른 목록으로 가면 편집·삭제 상태는 닫아요
  }

  const toggle = (id: string, done: boolean) =>
    updateItems((items) => items.map((i) => (i.id === id ? { ...i, done } : i)))

  const save = (id: string, title: string) => {
    updateItems((items) => items.map((i) => (i.id === id ? { ...i, title } : i)))
    setMode(null)
  }

  const remove = (id: string) => {
    updateItems((items) => items.filter((i) => i.id !== id))
    setMode(null)
  }

  return (
    <>
      {/* Figma: 문서 목록 — 너비 290 · 위 18 · 좌우 26 · 간격 6 */}
      <aside className="flex w-[290px] shrink-0 flex-col gap-1.5 bg-surface-soft px-[26px] py-[18px]">
        <h2 className="type-heading-17 text-ink">내 체크리스트</h2>
        {lists.map((l) => {
          const p = getProgress(l)
          return (
            <ChecklistListItem
              key={l.id}
              title={l.title}
              doneCount={p.done}
              totalCount={p.total}
              caption={listCaption(l, NOW)}
              selected={l.id === selectedId}
              onSelect={() => select(l.id)}
            />
          )
        })}
      </aside>

      {selected && (
        // key: 목록이 바뀌면 행 안의 입력 상태를 새로 시작해요
        <div key={selected.id} className="flex min-w-0 flex-1 flex-col gap-4 px-7 pt-[22px]">
          <ChecklistHeader list={selected} now={NOW} />

          <div className="flex items-center gap-2 rounded-md bg-surface px-3.5 py-2.5">
            <SquareCheck aria-hidden className="size-4 shrink-0 text-brand" />
            <p className="min-w-0 flex-1 type-body-13 text-ink-2">
              {shortDate(selected.confirmedAt)} 확정한 분석 결과로 만든 목록이에요. 같은 결과로 다시
              만들면 이 목록이 열려요.
            </p>
          </div>

          {groups.map((g) => {
            const rows = selected.items.filter((i) => i.group === g.key)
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
      )}
    </>
  )
}

function ChecklistHeader({ list, now }: { list: Checklist; now: string }) {
  const { done, total } = getProgress(list)

  return (
    <div className="flex items-start justify-between gap-4">
      <PageHeader crumb={`체크리스트 > ${list.noticeTitle}`} title={list.headline} />
      <div className="flex shrink-0 items-center gap-3 rounded-xl bg-brand px-4 py-2.5">
        <ProgressRing value={total ? (done / total) * 100 : 0} />
        <div className="flex flex-col text-right text-surface">
          <p className="type-heading-17">
            {done} / {total} 완료
          </p>
          <p className="type-caption">{deadlineLabel(list.deadline, now)}</p>
        </div>
      </div>
    </div>
  )
}
