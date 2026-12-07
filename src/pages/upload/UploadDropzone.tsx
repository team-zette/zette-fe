import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { Upload } from 'lucide-react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { ACCEPTED_EXTENSIONS } from './uploadFile'

const FORMAT_LABELS = ['PDF', 'JPG · PNG', 'HWP', 'DOCX']

export interface UploadDropzoneProps {
  /** true면 파일을 새로 받지 않아요 (업로드 중) */
  disabled: boolean
  error: string | null
  onSelectFiles: (files: File[]) => void
}

export function UploadDropzone({ disabled, error, onSelectFiles }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    onSelectFiles(Array.from(event.target.files ?? []))
    event.target.value = '' // 같은 파일을 다시 고를 수 있게 비워요.
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    if (!disabled) setIsDragging(true)
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsDragging(false)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
    if (!disabled) onSelectFiles(Array.from(event.dataTransfer.files))
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors',
        isDragging ? 'border-brand bg-brand-soft' : 'border-line-strong bg-surface-soft',
      )}
    >
      <span
        aria-hidden
        className="grid size-16 place-items-center rounded-lg bg-brand-soft text-brand"
      >
        <Upload className="size-7" strokeWidth={2} />
      </span>
      <p className="mt-4 type-heading-20 text-ink">파일을 여기에 끌어다 놓으세요</p>
      <p className="mt-3 type-body-13 text-ink-2">또는</p>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS.map((extension) => `.${extension}`).join(',')}
        onChange={handleInputChange}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
      />
      <Button
        variant="brand"
        className="mt-3"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        내 컴퓨터에서 선택
      </Button>
      <ul className="mt-3 flex flex-wrap justify-center gap-1.5">
        {FORMAT_LABELS.map((label) => (
          <li
            key={label}
            className="rounded-full bg-excluded px-2.5 py-0.5 type-caption text-ink-2"
          >
            {label}
          </li>
        ))}
      </ul>
      <p className="mt-3 type-body-13 text-ink-2">한 번에 1개 · 최대 25MB</p>
      {error && (
        <p role="alert" className="mt-2 type-body-13 text-error">
          {error}
        </p>
      )}
    </div>
  )
}
