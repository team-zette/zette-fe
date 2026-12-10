import { Check } from 'lucide-react'
import { ProgressBar } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDuration } from '@/lib/format'
import type { AnalysisJobResponse } from '@/types/analysisJob'
import {
  ANALYSIS_STEPS,
  getActiveStepIndex,
  getCompletedDurationSeconds,
  getStepStatus,
  type AnalysisStep,
  type StepStatus,
} from './analysisSteps'

/** Checkbox 와 같은 모양이지만 누를 수 없는 단계 표시 */
function StepIcon({ status }: { status: StepStatus }) {
  return (
    <span
      aria-hidden
      className={cn(
        'grid size-6 shrink-0 place-items-center rounded-sm border-2',
        status === 'done' && 'border-brand bg-brand text-surface',
        status === 'active' && 'border-brand bg-surface',
        status === 'pending' && 'border-line-strong bg-surface',
      )}
    >
      {status === 'done' && <Check className="size-3.5" strokeWidth={3} />}
      {status === 'active' && <span className="size-2 rounded-full bg-brand" />}
    </span>
  )
}

const STATUS_TEXT: Record<StepStatus, string> = {
  done: '완료',
  active: '진행 중',
  pending: '대기',
}

function StepItem({ step, status }: { step: AnalysisStep; status: StepStatus }) {
  return (
    <li aria-current={status === 'active' ? 'step' : undefined} className="flex gap-3.5">
      <StepIcon status={status} />
      <div className="min-w-0">
        <p
          className={cn(
            'type-body-15',
            status === 'done' && 'text-ink',
            status === 'active' && 'text-brand',
            status === 'pending' && 'text-ink-disabled',
          )}
        >
          {step.label}
          <span className="sr-only"> ({STATUS_TEXT[status]})</span>
        </p>
        {status !== 'pending' && step.detail && (
          <p className="type-caption text-ink-2">{step.detail}</p>
        )}
      </div>
    </li>
  )
}

export function AnalysisProgressCard({ job }: { job: AnalysisJobResponse | null }) {
  const done = job?.status === 'SUCCEEDED'
  const activeIndex = getActiveStepIndex(job)
  const duration = getCompletedDurationSeconds(job)
  const heading = done
    ? '분석이 끝났어요'
    : (ANALYSIS_STEPS[activeIndex]?.heading ??
      (job ? '분석이 진행 중이에요' : '분석 상태를 확인하고 있어요'))

  return (
    <section aria-busy={!done} className="rounded-xl bg-surface p-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="type-heading-17 text-ink">{heading}</h1>
        {duration !== null && (
          <p className="shrink-0 type-caption text-ink-2">{formatDuration(duration)} 소요</p>
        )}
      </div>
      {done ? (
        <ProgressBar value={100} label="분석 완료" className="mt-4" />
      ) : (
        <div
          role="progressbar"
          aria-label={heading}
          className="mt-4 h-2 overflow-hidden rounded-full bg-brand-soft"
        >
          <span
            aria-hidden
            className="mx-auto block h-full w-1/3 rounded-full bg-brand motion-safe:animate-pulse"
          />
        </div>
      )}
      {activeIndex >= 0 && (
        <ol className="mt-6 flex flex-col gap-7 px-2">
          {ANALYSIS_STEPS.map((step, index) => (
            <StepItem key={step.label} step={step} status={getStepStatus(index, activeIndex)} />
          ))}
        </ol>
      )}
    </section>
  )
}
