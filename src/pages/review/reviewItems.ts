import type { BadgeTone } from '@/components/ui'
import type { AnalysisResult, ExtractedItem, FieldKey, ItemStatus } from '@/types/analysis'

export type ReviewFilter = ItemStatus | 'all'

export const STATUS_ORDER: ItemStatus[] = ['needs_review', 'reconfirm', 'confirmed', 'excluded']

export const STATUS_LABEL: Record<ItemStatus, string> = {
  needs_review: '검토 필요',
  reconfirm: '재확정 필요',
  confirmed: '확정',
  excluded: '제외',
}

export const STATUS_TONE: Record<ItemStatus, BadgeTone> = {
  needs_review: 'review',
  reconfirm: 'reconfirm',
  confirmed: 'confirmed',
  excluded: 'excluded',
}

export const FIELD_LABEL: Record<FieldKey, string> = {
  eligibility: '신청 대상·조건',
  period: '신청 기간',
  deadline: '최종 마감일',
  documents: '제출 서류',
  method: '신청 방법',
  todo: '해야 할 일',
}

/** 목록에서 묶어 보여 주는 단위 */
export const REVIEW_SECTIONS: { title: string; fields: FieldKey[] }[] = [
  { title: '신청 대상·조건', fields: ['eligibility'] },
  { title: '기간 · 최종 마감일', fields: ['period', 'deadline'] },
  { title: '제출 서류', fields: ['documents'] },
  { title: '신청 방법', fields: ['method'] },
  { title: '해야 할 일', fields: ['todo'] },
]

/** 화면에 보여 줄 값: 사용자가 고친 값이 있으면 그 값 */
export function getDisplayValue(item: ExtractedItem) {
  return item.userValue ?? item.aiValue
}

/** 원문 p.1 · 2. 지원대상 */
export function getLocationText(item: ExtractedItem) {
  if (!item.evidence) return '원문 근거 없음'
  const { page, section } = item.evidence
  return section ? `원문 p.${page} · ${section}` : `원문 p.${page}`
}

export function countByStatus(items: ExtractedItem[]): Record<ItemStatus, number> {
  const counts: Record<ItemStatus, number> = {
    needs_review: 0,
    reconfirm: 0,
    confirmed: 0,
    excluded: 0,
  }
  for (const item of items) counts[item.status] += 1
  return counts
}

// TODO: 분석 결과 API 연결 후 교체
export const MOCK_RESULT: AnalysisResult & { shortTitle: string } = {
  documentId: 'rent-support',
  title: '2026년 ○○시 청년 월세 지원사업 참여자 모집 공고',
  shortTitle: '청년 월세 지원 모집 공고',
  fileName: '2026_청년월세지원_모집공고.pdf',
  pageCount: 4,
  analyzedAt: '2026-09-30T14:02:00+09:00',
  originalDeleted: true,
  items: [
    {
      id: 'eligibility-1',
      field: 'eligibility',
      aiValue: '○○시 거주 만 19~39세 무주택 청년',
      userValue: '공고일(9.21) 기준 만 19~39세 · ○○시 거주 · 무주택',
      status: 'needs_review',
      reviewReason: 'reference_date',
      reviewNote:
        "나이 기준일이 '공고일 현재'예요. 공고일(9.21) 기준 만 나이로 판단해야 해서 확인이 필요해요.",
      evidence: {
        quote: '공고일 현재 ○○시에 주민등록을 둔 만 19세~39세 무주택 청년으로서…',
        highlights: ['공고일 현재', '만 19세~39세'],
        page: 1,
        section: '2. 지원대상',
        lines: '2–3번째 줄',
      },
    },
    {
      id: 'eligibility-2',
      field: 'eligibility',
      aiValue: '기준중위소득 60% 이하',
      status: 'confirmed',
      evidence: {
        quote: '가구 소득이 기준중위소득 60% 이하인 자',
        highlights: ['기준중위소득 60% 이하'],
        page: 1,
        section: '2. 지원대상',
        lines: '4번째 줄',
      },
    },
    {
      id: 'eligibility-3',
      field: 'eligibility',
      aiValue: '부모와 따로 사는 1인 가구',
      status: 'confirmed',
      evidence: {
        quote: '부모와 별도 거주하는 1인 가구일 것',
        highlights: ['별도 거주하는 1인 가구'],
        page: 1,
        section: '2. 지원대상',
        lines: '5번째 줄',
      },
    },
    {
      id: 'period-1',
      field: 'period',
      aiValue: '접수 10.5(월) 09:00 – 10.16(금) 18:00',
      status: 'confirmed',
      date: { start: '2026-10-05T09:00:00+09:00', end: '2026-10-16T18:00:00+09:00' },
      evidence: {
        quote: '접수기간: 2026. 10. 5.(월) 09:00 ~ 10. 16.(금) 18:00',
        highlights: ['2026. 10. 5.(월) 09:00 ~ 10. 16.(금) 18:00'],
        page: 1,
        section: '3. 신청기간',
        lines: '1번째 줄',
      },
    },
    {
      id: 'deadline-1',
      field: 'deadline',
      aiValue: '최종 마감 10.16(금) 18:00',
      status: 'confirmed',
      date: { end: '2026-10-16T18:00:00+09:00' },
      evidence: {
        quote: '마감일 18:00 이후 접수분은 인정하지 않음',
        highlights: ['마감일 18:00'],
        page: 1,
        section: '3. 신청기간',
        lines: '2번째 줄',
      },
    },
    {
      id: 'deadline-2',
      field: 'deadline',
      aiValue: '보완 서류 제출 10.14(수) 18:00',
      userValue: '보완 서류 제출 10.15(목) 18:00',
      status: 'reconfirm',
      date: { end: '2026-10-15T18:00:00+09:00' },
      evidence: {
        quote: '보완 서류는 마감일 전일 18:00까지 제출하여야 함',
        highlights: ['마감일 전일 18:00까지'],
        page: 3,
        section: '7. 유의사항',
        lines: '3번째 줄',
      },
    },
    {
      id: 'documents-1',
      field: 'documents',
      aiValue: '주민등록등본 1부',
      status: 'confirmed',
      evidence: {
        quote: '주민등록등본 1부 (신청일 기준 1개월 이내 발급)',
        highlights: ['주민등록등본 1부'],
        page: 2,
        section: '4. 제출서류',
        lines: '1번째 줄',
      },
    },
    {
      id: 'documents-2',
      field: 'documents',
      aiValue: '임대차계약서 사본 1부',
      status: 'confirmed',
      evidence: {
        quote: '임대차계약서 사본 1부',
        highlights: ['임대차계약서 사본 1부'],
        page: 2,
        section: '4. 제출서류',
        lines: '2번째 줄',
      },
    },
    {
      id: 'documents-3',
      field: 'documents',
      aiValue: '소득 증빙 서류',
      status: 'needs_review',
      reviewReason: 'table_uncertain',
      reviewNote:
        '표 안의 글자를 정확히 읽지 못했어요. 어떤 소득 서류가 필요한지 원문을 확인해 주세요.',
      evidence: {
        quote: '소득 증빙: 건강보험료 납부확인서 또는 소득금액증명원',
        highlights: ['건강보험료 납부확인서', '소득금액증명원'],
        page: 2,
        section: '표 2',
      },
    },
    {
      id: 'method-1',
      field: 'method',
      aiValue: '○○시 청년포털 온라인 신청',
      status: 'confirmed',
      evidence: {
        quote: '○○시 청년포털 누리집에서 온라인으로 신청',
        highlights: ['청년포털 누리집에서 온라인으로 신청'],
        page: 2,
        section: '5. 신청방법',
        lines: '1번째 줄',
      },
    },
    {
      id: 'method-2',
      field: 'method',
      aiValue: '방문 접수 가능',
      status: 'excluded',
      evidence: {
        quote: '온라인 신청이 어려운 경우 주소지 행정복지센터 방문 접수 가능',
        highlights: ['방문 접수 가능'],
        page: 2,
        section: '5. 신청방법',
        lines: '2번째 줄',
      },
    },
    {
      id: 'todo-1',
      field: 'todo',
      aiValue: '신청 전 주민등록 주소 확인',
      status: 'confirmed',
      evidence: {
        quote: '신청 전 주민등록상 주소지를 반드시 확인할 것',
        highlights: ['주민등록상 주소지'],
        page: 3,
        section: '6. 신청 전 확인사항',
        lines: '1번째 줄',
      },
    },
    {
      id: 'todo-2',
      field: 'todo',
      aiValue: '선정 결과 문자 확인',
      status: 'confirmed',
      evidence: {
        quote: '선정 결과는 개별 문자로 안내함',
        highlights: ['개별 문자로 안내'],
        page: 3,
        section: '8. 선정 및 지급',
        lines: '1번째 줄',
      },
    },
  ],
}
