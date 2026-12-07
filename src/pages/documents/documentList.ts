/**
 * 내 문서 목록 데이터.
 * ⚠️ 문서 목록 형식은 아직 types/analysis.ts 에 없어요. 백엔드와 정한 뒤 그쪽으로 옮겨 주세요.
 */

export type DocumentStatus = 'needs_review' | 'confirmed' | 'failed'
export type DocumentFilter = DocumentStatus | 'all'

export interface DocumentSummary {
  id: string
  title: string
  fileName: string
  status: DocumentStatus
  analyzedAt: string
  itemCount?: number
  confirmedCount?: number
  reviewCount?: number
  todoCount?: number
  scheduleCount?: number
  /** hasTime 이 false 면 날짜만 보여 줘요. */
  deadline?: { at: string; hasTime: boolean }
  /** 예: '글자 인식 실패' */
  failReason?: string
}

export const STATUS_ORDER: DocumentStatus[] = ['needs_review', 'confirmed', 'failed']

export const STATUS_LABEL: Record<DocumentStatus, string> = {
  needs_review: '검토 필요',
  confirmed: '확정됨',
  failed: '분석 실패',
}

/** 이 날 수 이하로 남으면 D-day를 빨간색으로 보여 줘요. (시안: D-9 빨강, D-16 초록 — 기준 확정 필요) */
export const URGENT_DAYS = 9

/** 표 머리줄과 행이 같이 쓰는 열 배치 */
export const TABLE_GRID =
  'grid grid-cols-[minmax(0,1fr)_11rem_7.5rem_11rem_1rem] items-center gap-4'

export function getFileType(fileName: string) {
  return fileName.split('.').pop()?.toUpperCase() ?? ''
}

/** 항목 11개 · 확정 10 */
export function getSummaryText(document: DocumentSummary) {
  if (document.status === 'failed') return '다시 올리면 분석할 수 있어요'
  if (document.status === 'needs_review') {
    return `항목 ${document.itemCount ?? 0}개 · 확정 ${document.confirmedCount ?? 0}`
  }
  return `항목 ${document.itemCount ?? 0}개 · 할 일 ${document.todoCount ?? 0} · 일정 ${document.scheduleCount ?? 0}`
}

/** 검토가 남은 문서를 마감이 가까운 순으로 먼저, 나머지는 최근 분석한 순으로 */
export function sortDocuments(documents: DocumentSummary[]) {
  return [...documents].sort((a, b) => {
    const aNeedsReview = a.status === 'needs_review'
    const bNeedsReview = b.status === 'needs_review'
    if (aNeedsReview !== bNeedsReview) return aNeedsReview ? -1 : 1
    if (aNeedsReview) {
      return (a.deadline?.at ?? '9999').localeCompare(b.deadline?.at ?? '9999')
    }
    return b.analyzedAt.localeCompare(a.analyzedAt)
  })
}

export function countByStatus(documents: DocumentSummary[]): Record<DocumentStatus, number> {
  const counts: Record<DocumentStatus, number> = { needs_review: 0, confirmed: 0, failed: 0 }
  for (const document of documents) counts[document.status] += 1
  return counts
}

// ── 임시 데이터 ─────────────────────────────
// TODO: 문서 목록 API 연결 후 교체. D-day가 시안처럼 보이게 오늘 기준으로 날짜를 만들어요.

const KST_DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

function mockDate(daysFromToday: number, time = '00:00') {
  const day = KST_DAY.format(new Date(Date.now() + daysFromToday * 86_400_000))
  return `${day}T${time}:00+09:00`
}

export const MOCK_DOCUMENTS: DocumentSummary[] = [
  {
    id: 'national-employment',
    title: '국민취업지원제도 참여 신청 안내',
    fileName: '국민취업지원제도_안내.hwp',
    status: 'needs_review',
    analyzedAt: mockDate(-8, '10:20'),
    itemCount: 11,
    confirmedCount: 10,
    reviewCount: 1,
    deadline: { at: mockDate(9, '18:00'), hasTime: true },
  },
  {
    id: 'rent-support',
    title: '2026 청년 월세 한시 특별지원 공고',
    fileName: '2026_청년월세지원_모집공고.pdf',
    status: 'needs_review',
    analyzedAt: mockDate(-7, '14:02'),
    itemCount: 13,
    confirmedCount: 10,
    reviewCount: 3,
    deadline: { at: mockDate(16, '18:00'), hasTime: true },
  },
  {
    id: 'housing-benefit',
    title: '주거급여 수급자 정기 조사 안내',
    fileName: '주거급여_정기조사.pdf',
    status: 'confirmed',
    analyzedAt: mockDate(-11, '09:40'),
    itemCount: 7,
    todoCount: 5,
    scheduleCount: 2,
    deadline: { at: mockDate(20), hasTime: false },
  },
  {
    id: 'national-scholarship',
    title: '2학기 국가장학금 2차 신청 공고',
    fileName: '국가장학금_2차.docx',
    status: 'confirmed',
    analyzedAt: mockDate(-15, '16:12'),
    itemCount: 9,
    todoCount: 6,
    scheduleCount: 3,
    deadline: { at: mockDate(2, '18:00'), hasTime: true },
  },
  {
    id: 'move-in-report',
    title: '전입신고 안내문 사진',
    fileName: '전입신고_안내문.jpg',
    status: 'failed',
    analyzedAt: mockDate(-16, '11:05'),
    failReason: '글자 인식 실패',
  },
  {
    id: 'youth-savings',
    title: '청년 내일저축계좌 신청 안내',
    fileName: '청년내일저축계좌.pdf',
    status: 'confirmed',
    analyzedAt: mockDate(-22, '13:30'),
    itemCount: 8,
    todoCount: 6,
    scheduleCount: 2,
    deadline: { at: mockDate(-12), hasTime: false },
  },
]
