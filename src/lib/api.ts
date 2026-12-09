/**
 * 백엔드(zette-be) 호출 도우미.
 * path 는 스웨거 주소 그대로 '/api' 부터 써요.
 * 앞에 붙는 주소는 .env.local 의 VITE_API_BASE_URL 이에요. (백엔드 주소, /api 는 빼고)
 * 비워 두면 같은 도메인으로 요청하고, 개발 중에는 vite.config.ts 프록시가 localhost:8080 으로 넘겨요.
 *
 *   const jobs = await api<AnalysisJobListResponse>('/api/analysis-jobs?page=0')
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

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

/**
 * 백엔드는 응답마다 XSRF-TOKEN 쿠키를 만들어 줘요.
 * 첫 요청이 POST 라서 쿠키가 아직 없으면, GET 을 한 번 보내 쿠키부터 받아요.
 */
async function ensureCsrfToken() {
  if (getCsrfToken()) return
  await fetch(`${BASE_URL}/api/me`, { credentials: 'include' }).catch(() => undefined)
}

export class ApiError extends Error {
  readonly status: number
  /** 백엔드 에러 코드. 예: FILE_TOO_LARGE, UNAUTHENTICATED */
  readonly code?: string

  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

/** 백엔드 에러 응답 { code, message } 을 ApiError 로 바꿔요. */
function toApiError(status: number, body: string, fallback: string) {
  try {
    const parsed = JSON.parse(body) as { code?: string; message?: string }
    return new ApiError(status, parsed.message || fallback, parsed.code)
  } catch {
    return new ApiError(status, body || fallback)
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
    await ensureCsrfToken()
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
    const body = await res.text().catch(() => '')
    throw toApiError(res.status, body, res.statusText)
  }

  if (res.status === 204) return undefined as T

  return (await res.json()) as T
}

export interface UploadOptions {
  /** 0–1 사이의 보낸 비율 */
  onProgress?: (ratio: number) => void
  signal?: AbortSignal
}

/**
 * 파일 업로드 전용. fetch 는 업로드 진행률을 못 받아서 XMLHttpRequest 로 보내요.
 * 취소하면 AbortError, 네트워크가 끊기면 TypeError 로 끝나요.
 */
export async function apiUpload<T>(
  path: string,
  body: FormData,
  { onProgress, signal }: UploadOptions = {},
): Promise<T> {
  await ensureCsrfToken()

  return new Promise<T>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('업로드를 취소했어요.', 'AbortError'))
      return
    }

    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${BASE_URL}${path}`)
    xhr.withCredentials = true
    const csrfToken = getCsrfToken()
    if (csrfToken) xhr.setRequestHeader(CSRF_HEADER_NAME, csrfToken)

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total)
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve((xhr.responseText ? JSON.parse(xhr.responseText) : undefined) as T)
      } else {
        reject(toApiError(xhr.status, xhr.responseText, xhr.statusText))
      }
    }
    xhr.onerror = () => reject(new TypeError('네트워크 오류로 업로드하지 못했어요.'))
    xhr.onabort = () => reject(new DOMException('업로드를 취소했어요.', 'AbortError'))
    signal?.addEventListener('abort', () => xhr.abort(), { once: true })

    xhr.send(body)
  })
}
