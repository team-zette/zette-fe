import { useEffect, useState } from 'react'
import { Lock } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router'
import { AIBubble } from '@/components/ui'
import { AnalysisFailedCard } from './AnalysisFailedCard'
import { AnalysisProgressCard } from './AnalysisProgressCard'
import { ANALYSIS_STEPS, MAX_ANALYSIS_SECONDS } from './analysisSteps'

// TODO: 분석 상태 API 연결 후 실제 파일 정보·진행 상태로 교체
//       그때 ?mock=failed (실패 화면 미리 보기)도 함께 지워요.
const MOCK_FILE = { name: '2026_청년월세지원_모집공고.pdf', pageCount: 4 }
const MOCK_SECONDS_PER_STEP = 12
const MOCK_TOTAL_SECONDS = MOCK_SECONDS_PER_STEP * ANALYSIS_STEPS.length

/** 기능 2.2 · Figma 「분석 진행 화면 v1」 「분석 실패 화면 v1」 */
export function AnalyzingPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  const isFailed = searchParams.get('mock') === 'failed' || elapsedSeconds >= MAX_ANALYSIS_SECONDS
  const isDone = elapsedSeconds >= MOCK_TOTAL_SECONDS
  const activeIndex = Math.min(
    ANALYSIS_STEPS.length,
    Math.floor(elapsedSeconds / MOCK_SECONDS_PER_STEP),
  )
  const progress = Math.min(100, (elapsedSeconds / MOCK_TOTAL_SECONDS) * 100)

  // TODO: 끝나면 검토 화면(/documents/:documentId/review)으로 이동
  useEffect(() => {
    if (isDone || isFailed) return
    const timer = setInterval(() => setElapsedSeconds((current) => current + 1), 1000)
    return () => clearInterval(timer)
  }, [isDone, isFailed])

  return (
    <div className="flex flex-1 items-center justify-center overflow-y-auto p-8">
      <div className="flex w-[620px] flex-col gap-[18px]">
        {isFailed ? (
          <>
            <AIBubble>다시 올리면 처음부터 다시 읽어 드릴게요.</AIBubble>
            <AnalysisFailedCard onRetry={() => navigate('/upload')} />
          </>
        ) : (
          <>
            <AIBubble>
              <strong>{MOCK_FILE.name}</strong>({MOCK_FILE.pageCount}쪽)를 읽고 있어요. 보통 1분
              안에 끝나요.
            </AIBubble>
            <AnalysisProgressCard
              activeIndex={activeIndex}
              progress={progress}
              elapsedSeconds={elapsedSeconds}
            />
          </>
        )}
        <p className="mt-2 flex items-center justify-center gap-1.5 type-caption text-ink-2">
          <Lock aria-hidden className="size-3.5 shrink-0" />
          {isFailed
            ? '올린 파일은 분석이 멈춘 즉시 삭제했어요.'
            : '분석이 끝나면 원본과 변환 파일을 바로 삭제해요. 3분이 지나면 자동으로 멈춰요.'}
        </p>
      </div>
    </div>
  )
}
