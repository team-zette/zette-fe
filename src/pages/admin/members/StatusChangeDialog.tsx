import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { Button } from '@/components/ui'
import { updateAdminUserStatus } from '@/lib/adminApi'
import { ApiError } from '@/lib/api'
import type { AdminMember, MemberStatus, UpdateUserStatusResponse } from '@/types/adminMember'
import { ADMIN_CORS_MESSAGE, isAdminCorsRejection } from '../adminErrors'
import { STATUS_LABEL } from './membersData'

const MAX_REASON_LENGTH = 500

export function StatusChangeDialog({
  member,
  status,
  onClose,
  onSaved,
  onForbidden,
}: {
  member: AdminMember
  status: MemberStatus
  onClose: () => void
  onSaved: (updated: UpdateUserStatusResponse) => void
  onForbidden: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pending = useRef(false)
  const titleId = useId()
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [expired, setExpired] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedReason = reason.trim()
    if (pending.current || !trimmedReason || trimmedReason.length > MAX_REASON_LENGTH) return

    pending.current = true
    setSaving(true)
    setError(null)
    try {
      const updated = await updateAdminUserStatus(member.userId, { status, reason: trimmedReason })
      onSaved(updated)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setExpired(true)
      } else if (isAdminCorsRejection(err)) {
        setError(ADMIN_CORS_MESSAGE)
      } else if (err instanceof ApiError && err.status === 403) {
        setError('상태 변경 요청이 거부됐어요. 관리자 권한이나 요청 보안 토큰을 확인해 주세요.')
        onForbidden()
      } else {
        setError(
          err instanceof ApiError && err.code === 'LAST_ADMIN_CANNOT_BE_SUSPENDED'
            ? err.message
            : '회원 상태를 변경하지 못했어요. 다시 시도해 주세요.',
        )
      }
    } finally {
      pending.current = false
      setSaving(false)
    }
  }

  if (expired) return <Navigate to="/login?reason=expired" replace />

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="fixed inset-0 m-auto w-[min(440px,calc(100%-2rem))] rounded-xl bg-surface p-6 text-ink shadow-lg backdrop:bg-black/40"
      onCancel={(event) => {
        event.preventDefault()
        if (!pending.current) onClose()
      }}
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <h2 id={titleId} className="type-heading-20">
          회원 상태 변경
        </h2>
        <p className="type-body-14 text-ink-2">
          회원 {member.userId}의 상태를 '{STATUS_LABEL[status]}'로 변경할까요?
        </p>
        <label className="flex flex-col gap-2 type-body-14">
          변경 사유 (필수)
          <textarea
            required
            maxLength={MAX_REASON_LENGTH}
            rows={3}
            disabled={saving}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className="resize-y rounded-md border border-line bg-surface px-3 py-2 focus-visible:outline-brand"
          />
        </label>
        {error && (
          <p role="alert" className="type-body-14 text-error">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={saving} onClick={onClose}>
            취소
          </Button>
          <Button type="submit" disabled={saving || !reason.trim()}>
            {saving ? '변경 중…' : '변경 확인'}
          </Button>
        </div>
      </form>
    </dialog>
  )
}
