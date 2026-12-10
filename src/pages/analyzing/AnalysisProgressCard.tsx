import { Check, Loader } from 'lucide-react'
import { ProgressBar } from '@/components/ui'
import { formatDuration } from '@/lib/format'
import type { AnalysisJobResponse } from '@/types/analysisJob'
import { getCompletedDurationSeconds, getProgressMessage } from './analysisSteps'

/** 진행률을 모를 때 — 막대가 왼쪽에서 오른쪽으로 계속 흘러가요. */
function IndeterminateBar({ label }: { label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      className="mt-4 h-2 overflow-hidden rounded-full bg-brand-soft"
    >
      <span
        aria-hidden
        // 움직임 줄이기를 켠 사용자에겐 가운데에 멈춘 막대로 보여요.
        className="mx-auto block h-full w-2/5 rounded-full bg-brand motion-safe:mx-0 motion-safe:animate-indeterminate"
      />
    </div>
  )
}

/** 기능 2.2 · 퍼센트 없이 지금 하는 일을 글로 보여 주는 분석 진행 카드 */
export function AnalysisProgressCard({ job }: { job: AnalysisJobResponse | null }) {
  const done = job?.status === 'SUCCEEDED'
  const duration = getCompletedDurationSeconds(job)
  const heading = done ? '분석이 끝났어요' : '공고문을 분석하고 있어요'
  const message = getProgressMessage(job)

  return (
    <section aria-busy={!done} className="rounded-xl bg-surface p-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="type-heading-17 text-ink">{heading}</h1>
        {duration !== null && (
          <p className="shrink-0 type-caption text-ink-2">{formatDuration(duration)} 소요</p>
        )}
      </div>
      {job && <p className="mt-1 truncate type-caption text-ink-2">{job.fileName}</p>}

      {done ? (
        <ProgressBar value={100} label="분석 완료" className="mt-4 bg-brand-soft" />
      ) : (
        <IndeterminateBar label={heading} />
      )}

      <p role="status" className="mt-4 flex items-center gap-2 type-body-14 text-ink">
        {done ? (
          <Check aria-hidden className="size-4 shrink-0 text-brand" strokeWidth={2.5} />
        ) : (
          <Loader aria-hidden className="size-4 shrink-0 text-brand motion-safe:animate-spin" />
        )}
        {message}
      </p>
      {!done && (
        <p className="mt-1.5 type-caption text-ink-2">
          문서의 분량과 복잡도에 따라 분석 시간이 달라질 수 있어요.
        </p>
      )}
    </section>
  )
}
