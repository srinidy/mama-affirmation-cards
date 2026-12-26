const DAY = 86_400_000

/** Her local calendar date as YYYY-MM-DD. */
export function localDate(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** A whole number that goes up by one each calendar day, unaffected by clock changes. */
export function dayNumber(date: string): number {
  const [y, m, d] = date.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / DAY
}

export function addDays(date: string, days: number): string {
  return new Date((dayNumber(date) + days) * DAY).toISOString().slice(0, 10)
}

export function formatDate(date: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(dayNumber(date) * DAY).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' })
}

/** Monday to Sunday of the week holding this date. */
export function weekOf(date: string): string[] {
  const sinceMonday = (new Date(dayNumber(date) * DAY).getUTCDay() + 6) % 7
  return Array.from({ length: 7 }, (_, i) => addDays(date, i - sinceMonday))
}
