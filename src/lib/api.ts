/**
 * 백엔드(zette-be) 호출 도우미.
 * 주소 앞부분은 .env.local 의 VITE_API_BASE_URL 이고, 비어 있으면 '/api' 를 써요.
 * 개발 중에는 vite.config.ts 의 프록시가 /api 요청을 백엔드(localhost:8080)로 넘겨요.
 * 그래서 path 에는 '/api' 를 빼고 써요.
 *
 *   const jobs = await api<AnalysisJobListResponse>('/analysis-jobs?page=0')
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS', 'TRACE'])
const CSRF_COOKIE_NAME = 'XSRF-TOKEN'
const CSRF_HEADER_NAME = 'X-XSRF-TOKEN'

function getCsrfToken(): string | undefined {
  const prefix = `${CSRF_COOKIE_NAME}=`

  const cookie = document.cookie
    .split(';')
    .map((value) => value.trim())
    .find((value) => value.startsWith(prefix))

  if (!cookie) return undefined

  try {
    return decodeURIComponent(cookie.slice(prefix.length))
  } catch {
    return undefined
  }
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase()
  const isFormData = init.body instanceof FormData
  const headers = new Headers(init.headers)

  if (!isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (!SAFE_METHODS.has(method)) {
    const csrfToken = getCsrfToken()

    if (csrfToken && !headers.has(CSRF_HEADER_NAME)) {
      headers.set(CSRF_HEADER_NAME, csrfToken)
    }
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    ...init,
    headers,
  })

  if (!res.ok) {
    const message = await res.text().catch(() => '')
    throw new ApiError(res.status, message || res.statusText)
  }

  if (res.status === 204) return undefined as T

  return (await res.json()) as T
}
