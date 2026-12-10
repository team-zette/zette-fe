import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { AIBubble, Button, Card } from '@/components/ui'
import { ApiError } from '@/lib/api'
import { fetchAnalysisJob } from '@/lib/analysisJobs'
import type { AnalysisJobResponse } from '@/types/analysisJob'
import { AnalysisFailedCard } from './AnalysisFailedCard'
import { AnalysisProgressCard } from './AnalysisProgressCard'

const POLL_INTERVAL_MS = 2000

type JobView =
  | { kind: 'loading' }
  | { kind: 'job'; job: AnalysisJobResponse }
  | { kind: 'error'; message: string; canRetry: boolean }

export function AnalyzingPage() {
  const { documentId } = useParams()
  const navigate = useNavigate()
  const jobId = Number(documentId)

  return (
    <div className="flex flex-1 items-start justify-center overflow-y-auto p-8 sm:items-center">
      <div className="flex w-full max-w-[620px] flex-col gap-[18px]">
        {documentId && /^\d+$/.test(documentId) && Number.isSafeInteger(jobId) && jobId > 0 ? (
          <AnalysisJobView key={jobId} jobId={jobId} />
        ) : (
          <Card role="alert">
            <h1 className="type-heading-17">분석 작업을 찾을 수 없어요</h1>
            <Button size="sm" className="mt-3" onClick={() => navigate('/upload')}>
              문서 올리기
            </Button>
          </Card>
        )}
      </div>
    </div>
  )
}

function AnalysisJobView({ jobId }: { jobId: number }) {
  const navigate = useNavigate()
  const [view, setView] = useState<JobView>({ kind: 'loading' })
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined

    async function checkStatus() {
      try {
        const job = await fetchAnalysisJob(jobId, controller.signal)
        if (controller.signal.aborted) return

        if (job.status === 'SUCCEEDED') {
          navigate(`/documents/${jobId}/review`, { replace: true })
          return
        }

        setView({ kind: 'job', job })
        if (job.status === 'PROCESSING') {
          timer = setTimeout(checkStatus, POLL_INTERVAL_MS)
        }
      } catch (error) {
        if (controller.signal.aborted) return
        const notFound = error instanceof ApiError && error.status === 404
        setView({
          kind: 'error',
          message: notFound
            ? '분석 작업을 찾을 수 없어요.'
            : '분석 상태를 확인하지 못했어요. 다시 시도해 주세요.',
          canRetry: !notFound,
        })
      }
    }

    void checkStatus()
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
  }, [jobId, navigate, retryCount])

  if (view.kind === 'error') {
    return (
      <Card role="alert">
        <h1 className="type-heading-17">{view.message}</h1>
        <Button
          size="sm"
          className="mt-3"
          onClick={() => {
            if (!view.canRetry) {
              navigate('/upload')
              return
            }
            setView({ kind: 'loading' })
            setRetryCount((count) => count + 1)
          }}
        >
          {view.canRetry ? '다시 시도' : '문서 올리기'}
        </Button>
      </Card>
    )
  }

  if (view.kind === 'loading') return <AnalysisProgressCard />

  const { job } = view
  const failed = job.status === 'FAILED' || job.status === 'TIMED_OUT'

  return (
    <>
      <AIBubble>
        <strong className="wrap-anywhere">{job.fileName}</strong>
        {failed
          ? ' 분석을 끝내지 못했어요.'
          : job.processingStage === 'QUEUED'
            ? ' 분석 차례를 기다리고 있어요.'
            : ' 문서를 읽고 있어요.'}
      </AIBubble>
      {failed ? (
        <AnalysisFailedCard
          timedOut={job.status === 'TIMED_OUT'}
          failure={job.failure}
          onRetry={() => navigate('/upload')}
        />
      ) : (
        <AnalysisProgressCard stage={job.processingStage} />
      )}
    </>
  )
}
