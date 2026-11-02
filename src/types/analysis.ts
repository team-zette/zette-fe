/**
 * ⚠️ 초안 — AI 서버(zette-ai) · 백엔드(zette-be)와 합의해야 하는 데이터 형식이에요. (결정사항 Q11)
 * 합의가 끝나면 이 파일을 기준 문서로 삼고, 바뀌면 세 저장소를 같이 고쳐 주세요.
 */

/** AI가 찾아내는 항목 종류 (결정사항 Q04) */
export type FieldKey =
  | 'eligibility' // 신청 대상·조건
  | 'period' // 신청 기간
  | 'deadline' // 최종 마감일
  | 'documents' // 제출 서류
  | 'method' // 신청 방법
  | 'todo' // 해야 할 일

/** 항목 상태 — 화면의 배지와 1:1 */
export type ItemStatus =
  | 'needs_review' // 검토 필요
  | 'reconfirm' // 재확정 필요 (확정 후 사용자가 다시 고친 경우)
  | 'confirmed' // 확정
  | 'excluded' // 제외

/** '검토 필요' 사유 — 미결 질문 7번에서 목록 확정 필요 */
export type ReviewReason =
  | 'no_evidence' // 원문 근거를 찾지 못함
  | 'reference_date' // '공고일 현재' 같은 기준일 해석
  | 'relative_date' // '마감일 전일까지' 같은 상대 날짜
  | 'exception_clause' // 예외 조항
  | 'table_uncertain' // 표 인식이 불확실
  | 'other'

/** 원문 근거 — 원본 파일은 지우므로 문장과 위치만 보관해요 (결정사항 Q09) */
export interface Evidence {
  /** 근거 문장. 강조할 부분은 highlights 로 표시 */
  quote: string
  /** quote 안에서 형광펜으로 칠할 부분 */
  highlights?: string[]
  page: number
  /** 예: '2. 지원대상', '표 2' */
  section?: string
  /** 예: '2–3번째 줄' */
  lines?: string
}

export interface ExtractedItem {
  id: string
  field: FieldKey
  /** AI가 읽은 값 */
  aiValue: string
  /** 사용자가 고친 값 (없으면 aiValue 사용) */
  userValue?: string
  status: ItemStatus
  /** null 이면 근거 없음 → 반드시 needs_review */
  evidence: Evidence | null
  reviewReason?: ReviewReason
  /** 사용자에게 보여 줄 검토 사유 문장 */
  reviewNote?: string
  /** 날짜가 있는 항목만. ISO 8601 + 한국 시간 (예: 2026-10-16T18:00:00+09:00) */
  date?: {
    start?: string
    end?: string
  }
}

export interface AnalysisResult {
  documentId: string
  /** 예: 2026년 ○○시 청년 월세 지원사업 참여자 모집 공고 */
  title: string
  fileName: string
  pageCount: number
  analyzedAt: string
  /** 분석 후 원본 삭제 여부 — 항상 true 여야 해요 */
  originalDeleted: boolean
  items: ExtractedItem[]
}

/** 분석 작업 상태 (기능 2.2) */
export type AnalysisJobStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'timed_out'

export type AnalysisFailReason = 'timeout' | 'ocr_failed' | 'file_corrupted' | 'other'

export interface AnalysisJob {
  jobId: string
  documentId: string
  status: AnalysisJobStatus
  /** 0–100 */
  progress: number
  /** 지금 하고 있는 단계 */
  step: 'file_check' | 'read_text' | 'map_position' | 'extract' | 'prepare_review'
  failReason?: AnalysisFailReason
  startedAt: string
}
