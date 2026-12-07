import { cn } from '@/lib/cn'
import { DocumentRow } from './DocumentRow'
import { TABLE_GRID, type DocumentSummary } from './documentList'

export function DocumentTable({ documents }: { documents: DocumentSummary[] }) {
  return (
    // 화면이 낮으면 표가 줄어들고 목록(ul)만 스크롤돼요. 머리줄과 아래 안내 문구는 그대로 보여요.
    <div className="flex min-h-60 flex-col overflow-hidden rounded-xl bg-surface">
      <div
        aria-hidden
        className={cn(TABLE_GRID, 'bg-surface-soft px-5 py-3 type-caption text-ink-2')}
      >
        <span>문서 이름</span>
        <span>상태</span>
        <span>분석 날짜</span>
        <span>최종 마감</span>
        <span />
      </div>
      {documents.length > 0 ? (
        <ul aria-label="문서 목록" className="min-h-0 flex-1 overflow-y-auto">
          {documents.map((document) => (
            <DocumentRow key={document.id} document={document} />
          ))}
        </ul>
      ) : (
        <p className="border-t border-line py-12 text-center type-body-14 text-ink-2">
          찾는 문서가 없어요.
        </p>
      )}
    </div>
  )
}
