import { useEffect, useState } from 'react'
import { Lock } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import { AIBubble, Button, Card } from '@/components/ui'
import { ApiError } from '@/lib/api'
import { AnalysisFailedCard } from './AnalysisFailedCard'
import { AnalysisProgressCard } from './AnalysisProgressCard'
import { useAnalysisJobPolling } from './useAnalysisJobPolling'

/** 끝난 뒤 검토 화면으로 넘어가기 전에 기다리는 시간 */
const DONE_PAUSE_MS = 800

/** 로그인 풀림 · 없는 문서는 다시 확인해도 소용없어요. */
function isFatalError(error: unknown) {
  return error instanceof ApiError && (error.status === 401 || error.status === 404)
}

function getErrorMessage(error: unknown) {
  if (error instanceof DOMException && error.name === 'TimeoutError') {
    return '상태 조회 응답이 지연됐어요. 분석 상태를 다시 확인해 주세요.'
  }
  if (error instanceof ApiError) {
    if (error.status === 401) return '로그인이 풀렸어요. 다시 로그인해 주세요.'
    if (error.status === 404) return '문서를 찾을 수 없어요. 삭제됐거나 내 문서가 아니에요.'
  }
  return '분석 상태를 확인하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.'
}

/** 기능 2.2 · Figma 「분석 진행 화면 v1」 「분석 실패 화면 v1」 */
export function AnalyzingPage() {
  const { documentId } = useParams()
  const jobId = Number(documentId)
  return <AnalysisJobView key={documentId} jobId={jobId} />
}

function AnalysisJobView({ jobId }: { jobId: number }) {
  const validJobId = Number.isSafeInteger(jobId) && jobId > 0
  const navigate = useNavigate()
  const [retryKey, setRetryKey] = useState(0)
  const { job, error, paused } = useAnalysisJobPolling(jobId, retryKey)

  const isFailed = job?.status === 'FAILED' || job?.status === 'TIMED_OUT'
  const isSucceeded = job?.status === 'SUCCEEDED'

  // 끝나면 꽉 찬 막대와 '분석이 끝났어요'를 잠깐 보여 주고 검토 화면으로 넘어가요.
  // 뒤로 가기로 이 화면에 다시 오지 않게 replace 해요.
  useEffect(() => {
    if (!isSucceeded) return
    const timer = window.setTimeout(
      () => navigate(`/documents/${jobId}/review`, { replace: true }),
      DONE_PAUSE_MS,
    )
    return () => window.clearTimeout(timer)
  }, [isSucceeded, jobId, navigate])

  const fatalError = !validJobId ? '문서를 찾을 수 없어요.' : error ? getErrorMessage(error) : null
  const displayName = job ? (job.title ?? job.fileName) : null

  return (
    <div className="flex flex-1 items-center justify-center overflow-y-auto p-8">
      <div className="flex w-[620px] flex-col gap-[18px]">
        {fatalError || paused ? (
          <Card role={fatalError ? 'alert' : 'status'} className="flex flex-col items-start gap-3">
            <h1 className="type-heading-17 text-ink">
              {fatalError ? '분석 상태를 볼 수 없어요' : '자동 상태 확인을 멈췄어요'}
            </h1>
            <p className="type-body-14 text-ink-2">
              {fatalError ?? '최신 분석 상태를 직접 다시 확인할 수 있어요.'}
            </p>
            <div className="flex gap-2">
              {validJobId && !isFatalError(error) && (
                <Button size="sm" onClick={() => setRetryKey((key) => key + 1)}>
                  상태 재확인
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={() => navigate('/documents')}>
                내 문서 목록으로
              </Button>
            </div>
          </Card>
        ) : isFailed ? (
          <>
            <AIBubble>다시 올리면 처음부터 다시 읽어 드릴게요.</AIBubble>
            <AnalysisFailedCard job={job} onRetry={() => navigate('/upload')} />
          </>
        ) : (
          <>
            <AIBubble>
              {displayName ? (
                <>
                  <strong>{displayName}</strong>,{' '}
                  {isSucceeded
                    ? '다 읽었어요. 검토 화면으로 넘어갈게요.'
                    : job?.processingStage === 'QUEUED'
                      ? '분석 차례를 기다리고 있어요.'
                      : job?.processingStage === 'ANALYZING'
                        ? '문서를 분석하고 있어요.'
                        : '분석이 진행 중이에요.'}
                </>
              ) : (
                '분석 상태를 확인하고 있어요.'
              )}
            </AIBubble>
            <AnalysisProgressCard job={job} />
          </>
        )}
        <p className="mt-2 flex items-center justify-center gap-1.5 type-caption text-ink-2">
          <Lock aria-hidden className="size-3.5 shrink-0" />
          {isFailed
            ? '올린 파일은 분석이 멈춘 즉시 삭제했어요.'
            : '분석이 끝나면 원본과 변환 파일을 바로 삭제해요.'}
        </p>
      </div>
    </div>
  )
}
