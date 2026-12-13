import { cn } from '@/lib/cn'

const logo = {
  full: { width: 880, height: 260, alt: '제때 Zette' },
  'full-dark': { width: 188, height: 42, alt: '제때 Zette' },
  symbol: { width: 240, height: 240, alt: '' },
}

export function BrandLogo({ variant, className }: { variant: keyof typeof logo; className?: string }) {

  return (
    <img
      src={`${import.meta.env.BASE_URL}logo-${variant}.svg`}
      {...logo[variant]}
      className={cn('block shrink-0', variant === 'symbol' && 'bg-brand-soft', className)}
    />
  )
}
