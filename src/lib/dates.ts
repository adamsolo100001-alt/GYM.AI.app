export const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const pad = (value: number) => String(value).padStart(2, '0')

// Never use toISOString() to group local training days. Work from noon when
// adding calendar days so daylight-saving transitions do not shift dates.
export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function dateOf(day: string) {
  return new Date(`${day}T12:00:00`)
}

export function addDays(day: string, count: number) {
  const date = dateOf(day)
  date.setDate(date.getDate() + count)
  return dayKey(date)
}

export function weekday(day: string) {
  return (dateOf(day).getDay() + 6) % 7
}

export function weekOf(day: string) {
  const offset = weekday(day)
  return weekdayLabels.map((_, i) => addDays(day, i - offset))
}

export function formatDay(day: string, long = false) {
  return dateOf(day).toLocaleDateString(
    'en-US',
    long
      ? { weekday: 'long', month: 'long', day: 'numeric' }
      : { month: 'short', day: 'numeric', year: 'numeric' },
  )
}

export function clock(seconds: number) {
  const n = Math.max(0, Math.floor(seconds))
  const hours = Math.floor(n / 3600)
  return `${hours ? `${pad(hours)}:` : ''}${pad(Math.floor(n / 60) % 60)}:${pad(n % 60)}`
}

export function duration(seconds: number) {
  if (!seconds) return '0 min'
  if (seconds < 60) return `${seconds} sec`
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min`
  const minutes = Math.floor((seconds % 3600) / 60)
  return `${Math.floor(seconds / 3600)}h${minutes ? ` ${minutes}m` : ''}`
}
