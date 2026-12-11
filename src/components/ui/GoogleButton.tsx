import type { ComponentProps } from 'react'
import googleG from '@/assets/icons/google-g.svg'
import { cn } from '@/lib/cn'

/**
 * Google 로그인 · 연결 버튼 — Google 로그인 브랜드 가이드라인(라이트 테마)을 따라요.
 * 색 · 글꼴 · 크기는 Google이 정한 값이라 디자인 토큰 대신 그대로 써요.
 *  - 배경 #FFFFFF, 테두리 #747775 1px, 글자 #1F1F1F, Roboto Medium 14px
 *    (Roboto에 없는 한글은 Noto Sans KR Medium으로 보여요)
 *  - 크기 md 40px · sm 32px, 좌우 여백 12px, 로고와 글자 사이 10px
 *  - hover · 누름은 #303030 을 8% · 12% 덮어요.
 * 로그인 버튼 문구는 Google이 허용한 번역('Google 계정으로 로그인')만 써요.
 */
export type GoogleButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  children: string
  size?: 'sm' | 'md'
  /** 가로를 꽉 채우고, 로고는 왼쪽 · 글자는 가운데에 둬요. (로그인 화면) */
  fullWidth?: boolean
}

export function GoogleButton({
  children,
  size = 'md',
  fullWidth = false,
  type = 'button',
  className,
  ...rest
}: GoogleButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex max-w-full items-center rounded-full border border-[#747775] bg-white px-3',
        "font-['Roboto','Noto_Sans_KR',sans-serif] text-sm leading-5 font-medium text-[#1F1F1F]",
        'transition-shadow hover:shadow-[inset_0_0_0_999px_rgb(48_48_48_/_0.08)] active:shadow-[inset_0_0_0_999px_rgb(48_48_48_/_0.12)]',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand',
        'disabled:pointer-events-none disabled:opacity-40',
        size === 'md' ? 'h-10' : 'h-8',
        fullWidth && 'flex w-full',
        className,
      )}
      {...rest}
    >
      <img
        src={googleG}
        alt=""
        aria-hidden
        className={cn('shrink-0', size === 'md' ? 'size-5' : 'size-[18px]')}
      />
      <span
        className={cn(
          'min-w-0 truncate pl-2.5',
          // 가운데 정렬할 때는 오른쪽에도 로고만큼 비워서 글자가 정확히 가운데에 와요.
          fullWidth && 'flex-1 pr-[30px] text-center',
        )}
      >
        {children}
      </span>
    </button>
  )
}
