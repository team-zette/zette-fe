import { Check } from 'lucide-react'
import { ProgressBar } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDuration } from '@/lib/format'
import {
  ANALYSIS_STEPS,
  MAX_ANALYSIS_SECONDS,
  getEstimatedProgress,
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

export interface AnalysisProgressCardProps {
  /** 지금 진행 중인 단계 순서. 단계 수와 같으면 모두 끝난 상태 */
  activeIndex: number
  /** 첫 상태를 받기 전이면 null */
  elapsedSeconds: number | null
}

export function AnalysisProgressCard({ activeIndex, elapsedSeconds }: AnalysisProgressCardProps) {
  const heading = ANALYSIS_STEPS[activeIndex]?.heading ?? '분석이 끝났어요'

  return (
    <section aria-busy={activeIndex < ANALYSIS_STEPS.length} className="rounded-xl bg-surface p-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="type-heading-17 text-ink">{heading}</h1>
        {elapsedSeconds !== null && (
          <p className="shrink-0 type-caption text-ink-2">
            {formatDuration(Math.min(elapsedSeconds, MAX_ANALYSIS_SECONDS))} 경과 · 최대{' '}
            {formatDuration(MAX_ANALYSIS_SECONDS)}
          </p>
        )}
      </div>
      <ProgressBar
        value={
          activeIndex >= ANALYSIS_STEPS.length ? 100 : getEstimatedProgress(elapsedSeconds ?? 0)
        }
        label="분석 경과 시간"
        className="mt-4"
      />
      <ol className="mt-6 flex flex-col gap-7 px-2">
        {ANALYSIS_STEPS.map((step, index) => (
          <StepItem key={step.label} step={step} status={getStepStatus(index, activeIndex)} />
        ))}
      </ol>
    </section>
  )
}
