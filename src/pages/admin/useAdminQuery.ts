import { useEffect, useState } from 'react'

type QueryState<T> =
  { status: 'loading' } | { status: 'success'; data: T } | { status: 'error'; error: unknown }

export function useAdminQuery<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{
    load: typeof load
    attempt: number
    state: QueryState<T>
  }>()

  useEffect(() => {
    const controller = new AbortController()
    void load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) {
          setResult({ load, attempt, state: { status: 'success', data } })
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({ load, attempt, state: { status: 'error', error } })
        }
      },
    )
    return () => controller.abort()
  }, [load, attempt])

  const state: QueryState<T> =
    result?.load === load && result.attempt === attempt ? result.state : { status: 'loading' }

  return { state, reload: () => setAttempt((value) => value + 1) }
}
