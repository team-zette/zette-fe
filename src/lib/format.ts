/**
 * 날짜·숫자 표기 — design/zette-writing-rules.md 의 2·3·8번 규칙을 코드로 옮긴 거예요.
 * 화면에 날짜를 쓸 때는 직접 문자열을 만들지 말고 이 함수들을 써 주세요.
 *
 *   formatDate('2026-10-16T18:00:00+09:00')      → '10.16(금)'
 *   formatDateTime('2026-10-16T18:00:00+09:00')  → '10.16(금) 18:00'
 *   formatPeriod(start, end)                     → '10.5(월) – 10.16(금)'
 *   formatDDay('2026-10-16T18:00:00+09:00')      → 'D-16' | 'D-DAY' | '마감 지남'
 */

const TIME_ZONE = 'Asia/Seoul'

type DateInput = Date | string | number

const partsFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

interface KstParts {
  year: number
  month: number
  day: number
  weekday: string
  hour: string
  minute: string
}

function toDate(input: DateInput): Date {
  return input instanceof Date ? input : new Date(input)
}

/** 한국 시간 기준으로 연·월·일·요일·시·분을 꺼내요. */
function kstParts(input: DateInput): KstParts {
  const map: Record<string, string> = {}
  for (const part of partsFormatter.formatToParts(toDate(input))) {
    map[part.type] = part.value
  }
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    weekday: map.weekday ?? '',
    hour: (map.hour ?? '00').padStart(2, '0'),
    minute: (map.minute ?? '00').padStart(2, '0'),
  }
}

/** 10.16(금) — 올해가 아니면 2027.1.5(화) */
export function formatDate(input: DateInput, now: DateInput = new Date()): string {
  const d = kstParts(input)
  const thisYear = kstParts(now).year
  const md = `${d.month}.${d.day}(${d.weekday})`
  return d.year === thisYear ? md : `${d.year}.${md}`
}

/** 9.30 — 요일 없이 짧게. 올해가 아니면 2027.1.5 */
export function formatShortDate(input: DateInput, now: DateInput = new Date()): string {
  const d = kstParts(input)
  const thisYear = kstParts(now).year
  const md = `${d.month}.${d.day}`
  return d.year === thisYear ? md : `${d.year}.${md}`
}

/** 18:00 */
export function formatTime(input: DateInput): string {
  const d = kstParts(input)
  return `${d.hour}:${d.minute}`
}

/** 10.16(금) 18:00 */
export function formatDateTime(input: DateInput, now: DateInput = new Date()): string {
  return `${formatDate(input, now)} ${formatTime(input)}`
}

/** 10.5(월) – 10.16(금) */
export function formatPeriod(
  start: DateInput,
  end: DateInput,
  now: DateInput = new Date(),
): string {
  return `${formatDate(start, now)} – ${formatDate(end, now)}`
}

const pad2 = (n: number) => String(n).padStart(2, '0')

/**
 * 날짜 입력칸(<input type="date|time">)에 넣을 한국 시간 값
 *   '2026-12-20'                → { date: '2026-12-20', time: '' }
 *   '2026-12-20T18:00:00+09:00' → { date: '2026-12-20', time: '18:00' }
 */
export function toKstDateInput(iso: string): { date: string; time: string } {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return { date: iso, time: '' }
  const d = kstParts(iso)
  if (Number.isNaN(d.year)) return { date: '', time: '' }
  return { date: `${d.year}-${pad2(d.month)}-${pad2(d.day)}`, time: `${d.hour}:${d.minute}` }
}

/** 2026.08.14 — 연도까지 0을 채워서 (관리자 화면 표) */
export function formatFullDate(input: DateInput): string {
  const d = kstParts(input)
  return `${d.year}.${pad2(d.month)}.${pad2(d.day)}`
}

/** 2026.09.01 – 09.30 — 연도가 다르면 끝에도 연도를 붙여요. (관리자 통계 기간) */
export function formatDateRange(start: DateInput, end: DateInput): string {
  const s = kstParts(start)
  const e = kstParts(end)
  const to = `${pad2(e.month)}.${pad2(e.day)}`
  return `${formatFullDate(start)} – ${s.year === e.year ? to : `${e.year}.${to}`}`
}

/** 한국 날짜 기준으로 며칠 남았는지 (오늘 = 0, 지났으면 음수) */
export function daysUntil(deadline: DateInput, now: DateInput = new Date()): number {
  const a = kstParts(now)
  const b = kstParts(deadline)
  const from = Date.UTC(a.year, a.month - 1, a.day)
  const to = Date.UTC(b.year, b.month - 1, b.day)
  return Math.round((to - from) / 86_400_000)
}

/** D-16 / D-DAY / 마감 지남 */
export function formatDDay(deadline: DateInput, now: DateInput = new Date()): string {
  const days = daysUntil(deadline, now)
  if (days > 0) return `D-${days}`
  if (days === 0) return 'D-DAY'
  return '마감 지남'
}

/** 걸린 시간(초) → 0:48, 3:00 */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** 1,284 */
export function formatNumber(value: number): string {
  return value.toLocaleString('ko-KR')
}

/** 3.3MB, 25MB, 820KB */
export function formatFileSize(bytes: number): string {
  const mb = bytes / (1024 * 1024)
  if (mb >= 1) return `${Number.isInteger(mb) ? mb : mb.toFixed(1)}MB`
  return `${Math.max(1, Math.round(bytes / 1024))}KB`
}

/** haneul.k@gmail.com → ha***@gmail.com */
export function maskEmail(email: string): string {
  const [local = '', domain = ''] = email.split('@')
  if (!domain) return email
  return `${local.slice(0, 2)}***@${domain}`
}
