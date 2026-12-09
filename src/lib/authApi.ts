import { api } from '@/lib/api'
import type { MeResponse } from '@/types/auth'

const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:8080' : '')

/** Google OAuth 로그인 시작 */
export function startGoogleLogin(): void {
  window.location.assign(`${BASE_URL}/api/auth/google`)
}

/** 현재 로그인 사용자 정보 조회 */
export function getMe(): Promise<MeResponse> {
  return api<MeResponse>('/api/me')
}

/** 로그아웃 및 서버 세션 종료 */
export function logout(): Promise<void> {
  return api<void>('/api/auth/logout', {
    method: 'POST',
  })
}
