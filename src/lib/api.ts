/**
 * 백엔드(zette-be) 호출 도우미.
 * 주소 앞부분은 .env.local 의 VITE_API_BASE_URL 이고, 비어 있으면 '/api' 를 써요.
 * 개발 중에는 vite.config.ts 의 프록시가 /api 요청을 백엔드(localhost:8080)로 넘겨요.
 * 그래서 path 에는 '/api' 를 빼고 써요.
 *
 *   const jobs = await api<AnalysisJobListResponse>('/analysis-jobs?page=0')
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const isFormData = init.body instanceof FormData
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include', // 로그인 세션 쿠키 함께 보내기
    ...init,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...init.headers,
    },
  })

  if (!res.ok) {
    const message = await res.text().catch(() => '')
    throw new ApiError(res.status, message || res.statusText)
  }
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}
