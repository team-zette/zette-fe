import { useState, type FormEvent } from 'react'
import { Button, Input } from '@/components/ui'
import { ApiError } from '@/lib/api'
import type { ScheduleResponse, UpdateScheduleRequest } from '@/types/schedule'
import { ScheduleDialog } from './ScheduleDialog'
import { timePart } from './scheduleMapper'

export function ScheduleEditDialog({
  schedule,
  onSave,
  onClose,
}: {
  schedule: ScheduleResponse
  onSave: (data: UpdateScheduleRequest) => Promise<void>
  onClose: () => void
}) {
  const original = schedule.deadline ?? ''
  const [name, setName] = useState(schedule.name)
  const [date, setDate] = useState(original.slice(0, 10))
  const [time, setTime] = useState(timePart(original) ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const isDeadline = schedule.type === 'DEADLINE'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const trimmed = name.trim()
    if (!trimmed || trimmed.length > 255) {
      setError('일정 이름은 1~255자로 입력해 주세요.')
      return
    }
    const data: UpdateScheduleRequest = { name: trimmed }
    if (isDeadline && (date !== original.slice(0, 10) || time !== (timePart(original) ?? ''))) {
      if (!date) {
        setError('마감 날짜를 입력해 주세요.')
        return
      }
      const offset = /(Z|[+-]\d{2}:\d{2})$/.exec(original)?.[0] ?? '+09:00'
      data.deadline = time ? `${date}T${time}:00${offset}` : date
    }
    setSaving(true)
    setError('')
    try {
      await onSave(data)
      onClose()
    } catch (cause) {
      setError(
        cause instanceof ApiError ? cause.message : '일정을 수정하지 못했어요. 다시 시도해 주세요.',
      )
      setSaving(false)
    }
  }

  return (
    <ScheduleDialog
      titleId="schedule-edit-title"
      onClose={() => {
        if (!saving) onClose()
      }}
    >
      <form onSubmit={submit} className="flex flex-col gap-4">
        <h2 id="schedule-edit-title" className="type-heading-20">
          일정 수정
        </h2>
        <label className="flex flex-col gap-1 type-body-14">
          일정 이름
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            maxLength={255}
            disabled={saving}
          />
        </label>
        {isDeadline && (
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 type-body-14">
              마감 날짜
              <Input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                disabled={saving}
              />
            </label>
            <label className="flex flex-col gap-1 type-body-14">
              마감 시간
              <Input
                type="time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                disabled={saving}
              />
            </label>
          </div>
        )}
        {error && (
          <p role="alert" className="type-body-13 text-error">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            취소
          </Button>
          <Button type="submit" loading={saving}>
            저장
          </Button>
        </div>
      </form>
    </ScheduleDialog>
  )
}
