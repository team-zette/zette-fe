import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { AIBubble } from '@/components/ui'
import { RecentDocumentsPanel } from './RecentDocumentsPanel'
import { UploadDropzone } from './UploadDropzone'
import { UploadProgressCard } from './UploadProgressCard'
import { validateFiles } from './uploadFile'

/** 기능 2.1 · Figma 「업로드 화면 v1」 */
export function UploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const isUploading = file !== null && progress < 100

  // TODO: 업로드 API 연결 후 실제 진행률로 교체하고, 끝나면 분석 진행 화면으로 이동
  useEffect(() => {
    if (!isUploading) return
    const timer = setInterval(() => {
      setProgress((current) => Math.min(100, current + 4))
    }, 200)
    return () => clearInterval(timer)
  }, [isUploading])

  function handleSelectFiles(files: File[]) {
    const validationError = validateFiles(files)
    setError(validationError)
    if (validationError || !files[0]) return
    setFile(files[0])
    setProgress(0)
  }

  function handleCancel() {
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
