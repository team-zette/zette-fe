import { FlowArrow } from '@/components/login/FlowArrow'

export function LoginIllustration() {
  return (
    <div aria-hidden="true" className="flex w-[634.42px] shrink-0 items-center gap-[11.6px]">
      {/* 1. 공고문 카드 */}
      <div className="flex w-[150px] shrink-0 -rotate-3 flex-col items-start gap-1.5 rounded-md bg-surface-soft p-3.5">
        <p className="type-caption text-ink-2">모집 공고.pdf</p>
        <div className="flex w-full flex-col gap-1.5">
          <div className="h-1.5 w-full rounded-[3px] bg-line" />
          <div className="h-1.5 w-4/5 rounded-[3px] bg-line" />
          <div className="h-1.5 w-[110px] rounded-[3px] bg-highlight" />
          <div className="h-1.5 w-1/2 rounded-[3px] bg-line" />
        </div>
      </div>

      <FlowArrow className="shrink-0 text-review" />

      {/* 2. 체크리스트 카드 */}
      <div className="flex h-[91px] w-[170px] shrink-0 flex-col gap-[6.5px] rounded-md bg-surface-soft px-3.5 py-3">
        {[
          { label: '등본 발급', checked: true },
          { label: '이체 내역 출력', checked: false },
          { label: '온라인 신청', checked: false },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span
              className={`size-3.5 shrink-0 rounded-[4px] ${
                item.checked ? 'bg-brand' : 'border border-line-strong'
              }`}
            />
            <span className="type-caption text-ink">{item.label}</span>
          </div>
        ))}
      </div>

      <FlowArrow className="shrink-0 text-review" />

      {/* 3. 마감일 카드) */}
      <div className="flex w-[96px] shrink-0 rotate-3 flex-col items-start -space-y-px rounded-md bg-surface-soft p-2.5">
        <p className="w-full text-center type-caption text-ink-2">10월</p>
        <p className="w-full text-center type-heading-26 text-brand">16</p>
        <p className="w-full text-center type-caption text-ink">접수 마감</p>
      </div>
    </div>
  )
}
