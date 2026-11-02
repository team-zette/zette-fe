import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/**
 * 카드 규칙 (Figma에서는 컴포넌트가 아니라 규칙으로 정리)
 *  - default : 기본 카드 · bg/card · radius 20 · 여백 16
 *  - soft    : 연한 카드 · bg/soft · radius 16 · 여백 16 (원문 근거 인용)
 *  - emphasis: 강조 카드 · status/review-soft · radius 16 · 여백 12×14 (검토 사유)
 * 그림자와 테두리는 쓰지 않아요.
 */
export type CardTone = 'default' | 'soft' | 'emphasis'

const toneClass: Record<CardTone, string> = {
  default: 'rounded-xl bg-surface p-4',
  soft: 'rounded-lg bg-surface-soft p-4',
  emphasis: 'rounded-lg bg-review-soft px-3.5 py-3',
}

export type CardProps = ComponentProps<'div'> & {
  tone?: CardTone
}

export function Card({ tone = 'default', className, ...rest }: CardProps) {
  return <div className={cn(toneClass[tone], className)} {...rest} />
}
