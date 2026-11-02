/**
 * 백엔드(zette-be) 호출 도우미.
 * 주소는 .env.local 의 VITE_API_BASE_URL 에서 가져와요.
 *
 *   const result = await api<AnalysisResult>(`/documents/${id}/analysis`)
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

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
