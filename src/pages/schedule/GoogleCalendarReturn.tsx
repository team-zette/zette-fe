import { Navigate, useSearchParams } from 'react-router'

export function GoogleCalendarReturn() {
  const [params] = useSearchParams()
  const result = params.get('result')
  const code = params.get('code')
  const search = new URLSearchParams()
  if (result === 'connected' || result === 'failed') search.set('googleCalendar', result)
  if (result === 'failed' && code === 'INTEGRATION_UNAVAILABLE') search.set('unavailable', '1')
  return <Navigate to={{ pathname: '/schedule', search: search.toString() }} replace />
}
