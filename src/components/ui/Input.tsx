import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/**
 * Figma: Input — 기본 / 포커스 / 오류 / 읽기 전용
 * 포커스는 CSS로 자동 처리, 오류는 error, 읽기 전용은 readOnly 로 표시해요.
 */
export type InputProps = ComponentProps<'input'> & {
  error?: boolean
}

export function Input({ error = false, readOnly, className, ...rest }: InputProps) {
  return (
    <input
      readOnly={readOnly}
      aria-invalid={error || undefined}
      className={cn(
        'h-11 w-full rounded-md border-[1.5px] px-3.5 type-body-15 text-ink outline-none transition-shadow',
        'placeholder:text-ink-3',
        readOnly
          ? 'border-transparent bg-canvas text-ink-2'
          : error
            ? 'border-error bg-surface'
            : 'border-line bg-surface focus:border-brand focus:shadow-[0_0_0_3px_rgb(13_127_108_/_0.15)]',
        className,
      )}
      {...rest}
    />
  )
}
