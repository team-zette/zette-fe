import { Check, LoaderCircle } from 'lucide-react'
import { Card } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { AnalysisProcessingStage } from '@/types/analysisJob'
import { ANALYSIS_STAGE_LABELS } from './analysisSteps'

export function AnalysisProgressCard({ stage }: { stage?: AnalysisProcessingStage | null }) {
  const heading =
    stage === undefined
      ? '분석 상태를 확인하고 있어요'
      : stage === 'QUEUED'
        ? '분석 차례를 기다리는 중이에요'
        : '문서를 분석하고 있어요'

  return (
    <Card role="status" className="p-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="type-heading-17 text-ink">{heading}</h1>
        <LoaderCircle
          size={18}
          aria-hidden
          className="shrink-0 text-brand motion-safe:animate-spin"
        />
      </div>
      {stage && (
        <ol className="mt-6 flex flex-col gap-7 px-2">
          {(['QUEUED', 'ANALYZING'] as const).map((step) => {
            const active = step === stage
            const done = step === 'QUEUED' && stage === 'ANALYZING'
            return (
              <li key={step} aria-current={active ? 'step' : undefined} className="flex gap-3.5">
                <span
                  aria-hidden
                  className={cn(
                    'grid size-6 shrink-0 place-items-center rounded-sm border-2',
                    done
                      ? 'border-brand bg-brand text-surface'
                      : active
                        ? 'border-brand'
                        : 'border-line-strong',
                  )}
                >
                  {done && <Check size={14} strokeWidth={3} />}
                  {active && <span className="size-2 rounded-full bg-brand" />}
                </span>
                <p
                  className={cn(
                    'type-body-15',
                    active ? 'text-brand' : done ? 'text-ink' : 'text-ink-2',
                  )}
                >
                  {ANALYSIS_STAGE_LABELS[step]}
                  <span className="sr-only"> ({active ? '진행 중' : done ? '완료' : '대기'})</span>
                </p>
              </li>
            )
          })}
        </ol>
      )}
    </Card>
  )
}
