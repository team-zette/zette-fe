import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { AIBubble } from '@/components/ui'
import { uploadAnalysisJob } from '@/lib/analysisJobs'
import { RecentDocumentsPanel } from './RecentDocumentsPanel'
import { UploadDropzone } from './UploadDropzone'
import { UploadProgressCard } from './UploadProgressCard'
import { getUploadErrorMessage, validateFiles } from './uploadFile'

/** 기능 2.1 · Figma 「업로드 화면 v1」 · POST /api/analysis-jobs */
export function UploadPage() {
  const navigate = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  // 진행 중인 업로드를 취소할 때 써요.
  const controllerRef = useRef<AbortController | null>(null)

  const isUploading = file !== null

  // 화면을 떠나면 진행 중인 업로드를 멈춰요.
  useEffect(() => () => controllerRef.current?.abort(), [])

  async function upload(selected: File) {
    const controller = new AbortController()
    controllerRef.current = controller
    setFile(selected)
    setProgress(0)
    setError(null)

    try {
      const job = await uploadAnalysisJob(selected, {
        signal: controller.signal,
        onProgress: (ratio) => setProgress(Math.round(ratio * 100)),
      })
      navigate(`/upload/${job.jobId}/analyzing`)
    } catch (uploadError) {
      if (controller.signal.aborted) return
      setFile(null)
      setProgress(0)
      setError(getUploadErrorMessage(uploadError))
    } finally {
      if (controllerRef.current === controller) controllerRef.current = null
    }
  }

  function handleSelectFiles(files: File[]) {
    const validationError = validateFiles(files)
    setError(validationError)
    if (validationError || !files[0]) return
    void upload(files[0])
  }

  function handleCancel() {
    controllerRef.current?.abort()
    setFile(null)
    setProgress(0)
  }

  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto px-7 py-[22px]">
        <PageHeader crumb="문서 올리기" title="어떤 공고를 정리해 드릴까요?" />
        <AIBubble>
          공고문 파일을 하나 올려 주세요.{' '}
          <strong>신청 대상 · 기간 · 마감일 · 제출 서류 · 신청 방법 · 해야 할 일</strong>을 찾아
          드릴게요. 원본은 분석이 끝나면 바로 지워요.
        </AIBubble>
        <UploadDropzone disabled={isUploading} error={error} onSelectFiles={handleSelectFiles} />
        {file && <UploadProgressCard file={file} progress={progress} onCancel={handleCancel} />}
      </div>
      <RecentDocumentsPanel />
    </>
  )
}
