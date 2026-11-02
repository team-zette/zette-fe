import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/** Figma: Button — 종류(기본·브랜드·테두리·위험) × 크기(S·M·L) × 상태(기본·hover·비활성) */
export type ButtonVariant = 'primary' | 'brand' | 'outline' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const variantClass: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-surface hover:bg-hover-primary', // 기본
  brand: 'bg-brand text-surface hover:bg-brand-dark', // 브랜드
  outline: 'border-[1.5px] border-line bg-surface text-ink hover:bg-canvas', // 테두리
  danger: 'bg-error text-surface hover:bg-hover-danger', // 위험
}

const sizeClass: Record<ButtonSize, string> = {
  sm: 'h-[34px] px-3.5 type-button-sm', // 34px, 좌우 14
  md: 'h-11 px-5 type-button-md', // 44px, 좌우 20
  lg: 'h-[52px] px-6 type-button-md', // 52px, 좌우 24
}

export type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
  size?: ButtonSize
  /** true면 비활성 + '처리 중…' 표시 */
  loading?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md whitespace-nowrap transition-colors',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand',
        'disabled:pointer-events-none disabled:opacity-40', // 비활성 = 불투명도 40%
        variantClass[variant],
        sizeClass[size],
        className,
      )}
      {...rest}
    >
      {loading ? '처리 중…' : children}
    </button>
  )
}
