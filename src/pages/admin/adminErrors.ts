import { ApiError } from '@/lib/api'

export const ADMIN_CORS_MESSAGE =
  '서버가 이 프론트 주소의 요청을 허용하지 않아요. 허용된 주소로 접속해 주세요.'

export function isAdminCorsRejection(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 403 &&
    error.message.trim() === 'Invalid CORS request'
  )
}
