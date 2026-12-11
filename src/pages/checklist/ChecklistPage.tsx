import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { SquareCheck } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ApiError } from '@/lib/api'
import { formatDate, formatDateTime, formatShortDate, formatDDay } from '@/lib/format'
import {
  getChecklists,
  getChecklist,
  updateChecklistItem,
  deleteChecklistItem,
} from '@/lib/checklistApi'
import { ChecklistRow } from './ChecklistRow'
import { ChecklistListItem } from './ChecklistListItem'
import { ProgressRing } from './ProgressRing'
import { mapChecklistSummary, mapChecklistDetail, mapChecklistItem } from './checklistMapper'
import type { ChecklistGroup, ChecklistSummary, ChecklistDetail } from './checklistMapper'

/** 기능 4.1 · Figma 「체크리스트 화면 v1」 */

type RowMode = { id: string; kind: 'edit' | 'delete' } | null

const groups: { key: ChecklistGroup; title: string }[] = [
  { key: 'documents', title: '제출 서류' },
  { key: 'todo', title: '해야 할 일' },
]

/** 상세 항목 기준 진행률 계산 */
function getProgress(list: ChecklistDetail) {
  return {
    done: list.items.filter((item) => item.done).length,
    total: list.items.length,
  }
}

/** 마감일 표시 문구 */
function deadlineCaption(list: ChecklistSummary | ChecklistDetail, compact = false): string {
  if (!list.deadline) {
    return '마감일 정보 없음'
  }

  const deadline = new Date(list.deadline)

  if (Number.isNaN(deadline.getTime())) {
    return '마감일 정보 없음'
  }

  const dateLabel = list.deadlineHasTime
    ? formatDateTime(deadline)
    : compact
      ? formatShortDate(deadline)
      : formatDate(deadline)

  if (list.deadlineConfirmed !== true) {
    return `${dateLabel} 마감 · 미확정`
  }

  const dDay =
    list.deadlineHasTime && deadline.getTime() <= Date.now() ? '마감 지남' : formatDDay(deadline)

  return `${dDay} · ${dateLabel} 마감`
}

/** 목록 카드의 보조 문구 */
function listCaption(list: ChecklistSummary): string {
  if (list.totalCount > 0 && list.doneCount === list.totalCount) {
    return '모두 완료'
  }

  return deadlineCaption(list, true)
}
/** API 오류 안내 */
function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return '로그인이 필요해요. 다시 로그인해 주세요.'
    }

    if (error.status === 404) {
      return '요청한 정보를 찾을 수 없어요.'
    }
  }

  return fallback
}

export function ChecklistPage() {
  const { checklistId } = useParams()
  const { state } = useLocation() as {
    state: { creationNotice?: { checklistId: string; jobId: number; message: string } } | null
  }
  const creationNotice = state?.creationNotice
  const [lists, setLists] = useState<ChecklistSummary[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selected, setSelected] = useState<ChecklistDetail | null>(null)
  const [mode, setMode] = useState<RowMode>(null)

  const [listLoading, setListLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)

  const [listError, setListError] = useState<string | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const [listRetry, setListRetry] = useState(0)
  const [detailRetry, setDetailRetry] = useState(0)

  const [pending, setPending] = useState(false)
  const mutationLock = useRef(false)

  /** 체크리스트 목록 조회 */
  useEffect(() => {
    let cancelled = false

    async function loadLists() {
      setListLoading(true)
      setListError(null)

      try {
        const summaries: ChecklistSummary[] = []
        const size = 20
        let page = 0

        while (!cancelled) {
          const response = await getChecklists({ page, size })

          if (cancelled) return

          summaries.push(...response.items.map(mapChecklistSummary))

          if (response.items.length === 0 || summaries.length >= response.totalElements) {
            break
          }

          page += 1
        }

        if (cancelled) return

        setLists(summaries)
        setSelectedId(summaries.find((list) => list.id === checklistId)?.id ?? summaries[0]?.id ?? null)
      } catch (error) {
        if (!cancelled) {
          setListError(getErrorMessage(error, '체크리스트 목록을 불러오지 못했어요.'))
        }
      } finally {
        if (!cancelled) {
          setListLoading(false)
        }
      }
    }

    void loadLists()

    return () => {
      cancelled = true
    }
  }, [checklistId, listRetry])

  /** 선택된 체크리스트 상세 조회 */
  useEffect(() => {
    if (selectedId === null) return

    let cancelled = false

    async function loadDetail(id: string) {
      setDetailLoading(true)
      setDetailError(null)
      setSelected(null)

      try {
        const response = await getChecklist(Number(id))

        if (cancelled) return

        const detail = mapChecklistDetail(response)
        const progress = getProgress(detail)

        setSelected(detail)

        setLists((prev) =>
          prev.map((list) =>
            list.id === id
              ? {
                  ...list,
                  title: detail.title,
                  doneCount: progress.done,
                  totalCount: progress.total,
                  deadline: detail.deadline,
                  deadlineHasTime: detail.deadlineHasTime,
                  deadlineConfirmed: detail.deadlineConfirmed,
                }
              : list,
          ),
        )
      } catch (error) {
        if (!cancelled) {
          setDetailError(getErrorMessage(error, '체크리스트 상세 정보를 불러오지 못했어요.'))
        }
      } finally {
        if (!cancelled) {
          setDetailLoading(false)
        }
      }
    }

    void loadDetail(selectedId)

    return () => {
      cancelled = true
    }
  }, [selectedId, detailRetry])

  /** 목록 선택 */
  const select = (id: string) => {
    if (mutationLock.current || id === selectedId) return

    setSelected(null)
    setDetailLoading(true)
    setDetailError(null)
    setActionError(null)
    setSelectedId(id)
    setMode(null)
  }

  /** 상세 데이터와 왼쪽 목록 진행률 동기화 */
  const applyDetail = (detail: ChecklistDetail) => {
    const progress = getProgress(detail)

    setSelected(detail)

    setLists((prev) =>
      prev.map((list) =>
        list.id === detail.id
          ? {
              ...list,
              doneCount: progress.done,
              totalCount: progress.total,
            }
          : list,
      ),
    )
  }

  /** 중복 수정 요청 방지 및 오류 처리 */
  const runMutation = async (action: () => Promise<void>, fallback: string) => {
    if (mutationLock.current) return

    mutationLock.current = true
    setPending(true)
    setActionError(null)

    try {
      await action()
    } catch (error) {
      setActionError(getErrorMessage(error, fallback))
    } finally {
      mutationLock.current = false
      setPending(false)
    }
  }

  /** 항목 완료 상태 변경 */
  const toggle = async (id: string, done: boolean) => {
    if (!selected) return

    const current = selected

    await runMutation(async () => {
      const response = await updateChecklistItem(Number(id), {
        completed: done,
      })

      const updated = mapChecklistItem(response)

      applyDetail({
        ...current,
        items: current.items.map((item) => (item.id === id ? updated : item)),
      })
    }, '완료 상태를 변경하지 못했어요. 다시 시도해 주세요.')
  }

  /** 항목명 수정 */
  const save = async (id: string, title: string) => {
    if (!selected || !title.trim()) return

    const current = selected

    await runMutation(async () => {
      const response = await updateChecklistItem(Number(id), {
        name: title.trim(),
      })

      const updated = mapChecklistItem(response)

      applyDetail({
        ...current,
        items: current.items.map((item) => (item.id === id ? updated : item)),
      })

      setMode(null)
    }, '항목을 수정하지 못했어요. 다시 시도해 주세요.')
  }

  /** 항목 삭제 */
  const remove = async (id: string) => {
    if (!selected) return

    const current = selected

    await runMutation(async () => {
      await deleteChecklistItem(Number(id))

      applyDetail({
        ...current,
        items: current.items.filter((item) => item.id !== id),
      })

      setMode(null)
    }, '항목을 삭제하지 못했어요. 다시 시도해 주세요.')
  }

  return (
    <>
      {/* Figma: 문서 목록 — 너비 290 · 위 18 · 좌우 26 · 간격 6 */}
      <aside className="flex w-[290px] shrink-0 flex-col gap-1.5 bg-surface-soft px-[26px] py-[18px]">
        <h2 className="type-heading-17 text-ink">내 체크리스트</h2>

        {listLoading && (
          <p role="status" className="type-body-13 text-ink-2">
            체크리스트를 불러오는 중이에요.
          </p>
        )}

        {listError && (
          <div role="alert" className="flex flex-col gap-2">
            <p className="type-body-13 text-ink-2">{listError}</p>
            <button
              type="button"
              className="type-body-13 text-brand"
              onClick={() => setListRetry((prev) => prev + 1)}
            >
              다시 시도
            </button>
          </div>
        )}

        {!listLoading && !listError && lists.length === 0 && (
          <p className="type-body-13 text-ink-2">아직 생성된 체크리스트가 없어요.</p>
        )}

        {!listLoading &&
          !listError &&
          lists.map((list) => (
            <ChecklistListItem
              key={list.id}
              title={list.title}
              doneCount={list.doneCount}
              totalCount={list.totalCount}
              caption={listCaption(list)}
              selected={list.id === selectedId}
              onSelect={() => select(list.id)}
            />
          ))}
      </aside>

      <div
        key={selectedId}
        className="flex min-w-0 flex-1 flex-col gap-4 px-7 pt-[22px]"
        aria-busy={detailLoading || pending}
      >
        {detailLoading && (
          <p role="status" className="type-body-13 text-ink-2">
            체크리스트 상세 정보를 불러오는 중이에요.
          </p>
        )}

        {detailError && (
          <div role="alert" className="flex flex-col gap-2">
            <p className="type-body-13 text-ink-2">{detailError}</p>
            <button
              type="button"
              className="self-start type-body-13 text-brand"
              onClick={() => setDetailRetry((prev) => prev + 1)}
            >
              다시 시도
            </button>
          </div>
        )}

        {!listLoading && !listError && selectedId === null && (
          <p className="type-body-13 text-ink-2">분석 결과에서 체크리스트를 만들어 보세요.</p>
        )}

        {selected && selected.id === selectedId && !detailLoading && !detailError && (
          <>
            <ChecklistHeader list={selected} />

            {creationNotice?.checklistId === selected.id && (
              <div
                role="status"
                className="rounded-md bg-surface px-3.5 py-2.5 type-body-13 text-ink-2"
              >
                <p>{creationNotice.message}</p>
                <Link
                  className="text-brand underline"
                  to={`/documents/${creationNotice.jobId}/review`}
                >
                  검토 화면으로 돌아가기
                </Link>
              </div>
            )}

            <div className="flex items-center gap-2 rounded-md bg-surface px-3.5 py-2.5">
              <SquareCheck aria-hidden className="size-4 shrink-0 text-brand" />
              <p className="min-w-0 flex-1 type-body-13 text-ink-2">
                {selected.confirmedAt
                  ? `${formatDateTime(selected.confirmedAt)}에 마지막으로 확정한 분석 결과예요.`
                  : '확정한 분석 결과로 만든 목록이에요.'}{' '}
                같은 결과로 다시 만들면 이 목록이 열려요.
              </p>
            </div>

            {actionError && (
              <p role="alert" className="type-body-13 text-ink-2">
                {actionError}
              </p>
            )}

            {pending && (
              <p role="status" className="type-body-13 text-ink-2">
                변경사항을 저장하는 중이에요.
              </p>
            )}

            {selected.items.length === 0 && (
              <p className="type-body-13 text-ink-2">남아 있는 체크리스트 항목이 없어요.</p>
            )}

            <fieldset disabled={pending} className="flex min-w-0 flex-col gap-4 border-0 p-0">
              {groups.map((group) => {
                const rows = selected.items.filter((item) => item.group === group.key)

                if (rows.length === 0) return null

                return (
                  <section key={group.key} className="flex flex-col gap-1.5">
                    <h3 className="type-heading-17 text-ink">{group.title}</h3>

                    <div className="flex flex-col gap-px overflow-hidden rounded-xl bg-line">
                      {rows.map((item) => (
                        <ChecklistRow
                          key={item.id}
                          title={item.title}
                          source={item.source}
                          done={item.done}
                          editing={mode?.id === item.id && mode.kind === 'edit'}
                          deleting={mode?.id === item.id && mode.kind === 'delete'}
                          onToggle={(done) => void toggle(item.id, done)}
                          onEdit={() => setMode({ id: item.id, kind: 'edit' })}
                          onDelete={() => setMode({ id: item.id, kind: 'delete' })}
                          onSave={(title) => void save(item.id, title)}
                          onCancel={() => setMode(null)}
                          onConfirmDelete={() => void remove(item.id)}
                        />
                      ))}
                    </div>
                  </section>
                )
              })}
            </fieldset>
          </>
        )}
      </div>
    </>
  )
}

function ChecklistHeader({ list }: { list: ChecklistDetail }) {
  const { done, total } = getProgress(list)

  return (
    <div className="flex items-start justify-between gap-4">
      <PageHeader crumb={`체크리스트 > ${list.title}`} title={`${list.title}, 이렇게 준비해요`} />

      <div className="flex shrink-0 items-center gap-3 rounded-xl bg-brand px-4 py-2.5">
        <ProgressRing value={total ? (done / total) * 100 : 0} />

        <div className="flex flex-col text-right text-surface">
          <p className="type-heading-17">
            {done} / {total} 완료
          </p>

          <p className="type-caption">{deadlineCaption(list)}</p>
        </div>
      </div>
    </div>
  )
}
