import { Button, Card, ProgressBar } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatFileSize } from '@/lib/format'
import { getExtension } from './uploadFile'

export interface UploadProgressCardProps {
  file: File
  /** 0–100 */
  progress: number
  onCancel: () => void
}

export function UploadProgressCard({ file, progress, onCancel }: UploadProgressCardProps) {
  const extension = getExtension(file.name).toUpperCase()

  return (
    <Card className="flex items-center gap-4">
      <span
        aria-hidden
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-md type-caption',
          extension === 'PDF' ? 'bg-error-soft text-error' : 'bg-brand-soft text-brand-dark',
        )}
      >
        {extension}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-4">
          <p className="truncate type-body-14 text-ink">{file.name}</p>
          <p className="shrink-0 type-caption text-ink-2">
            {formatFileSize((file.size * progress) / 100)} / {formatFileSize(file.size)} ·{' '}
            {progress}%
          </p>
        </div>
        <ProgressBar value={progress} label="업로드 진행률" className="mt-1.5" />
      </div>
      <Button variant="outline" size="md" onClick={onCancel}>
        취소
      </Button>
    </Card>
  )
}
