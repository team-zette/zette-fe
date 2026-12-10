import { Link, Navigate } from 'react-router'
import { Button, Card } from '@/components/ui'
import { ApiError } from '@/lib/api'
import { ADMIN_CORS_MESSAGE, isAdminCorsRejection } from './adminErrors'

export function AdminForbidden() {
  return (
    <Card className="flex flex-col items-center gap-3 px-5 py-8">
      <p role="alert" className="type-body-14 text-ink">
        관리자 페이지에 접근할 권한이 없어요.
      </p>
      <Link to="/upload" className="type-body-14 text-brand underline">
        문서 업로드로 이동
      </Link>
    </Card>
  )
}

export function AdminRequestError({
  error,
  message,
  onRetry,
}: {
  error: unknown
  message: string
  onRetry: () => void
}) {
  if (error instanceof ApiError && error.status === 401) {
    return <Navigate to="/login?reason=expired" replace />
  }

  const corsRejected = isAdminCorsRejection(error)
  if (!corsRejected && error instanceof ApiError && error.status === 403) {
    return <AdminForbidden />
  }
  return (
    <Card className="flex flex-col items-center gap-3 px-5 py-8">
      <p role="alert" className="type-body-14 text-ink">
        {corsRejected ? ADMIN_CORS_MESSAGE : message}
      </p>
      {!corsRejected && (
        <Button variant="outline" onClick={onRetry}>
          다시 시도
        </Button>
      )}
    </Card>
  )
}
