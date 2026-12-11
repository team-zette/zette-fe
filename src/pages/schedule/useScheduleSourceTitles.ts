import { useEffect, useRef, useState } from 'react'
import { fetchAnalysisJob } from '@/lib/analysisJobs'
import type { ScheduleResponse } from '@/types/schedule'

export function useScheduleSourceTitles(items: ScheduleResponse[]) {
  const requests = useRef(new Map<number, Promise<string | undefined>>())
  const [titles, setTitles] = useState(() => new Map<number, string>())

  useEffect(() => {
    let active = true
    const jobIds = new Set(items.map(({ jobId }) => jobId).filter((id) => Number.isInteger(id) && id > 0))

    for (const jobId of jobIds) {
      let request = requests.current.get(jobId)
      if (!request) {
        request = fetchAnalysisJob(jobId)
          .then(({ title, fileName }) => title?.trim() || fileName?.trim() || undefined)
          .catch(() => undefined)
        requests.current.set(jobId, request)
      }

      void request.then((title) => {
        if (!active || !title) return
        setTitles((previous) => {
          if (previous.get(jobId) === title) return previous
          return new Map(previous).set(jobId, title)
        })
      })
    }

    return () => {
      active = false
    }
  }, [items])

  return titles
}
