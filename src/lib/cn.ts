import { clsx, type ClassValue } from 'clsx'

/** 조건부 className 합치기: cn('px-4', isActive && 'bg-brand') */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}
