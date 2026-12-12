import { useLayoutEffect, useState } from 'react'
import { dayKey } from './dates.ts'

export function useNow(interval = 30000, resetOn?: unknown) {
  const [now, setNow] = useState(Date.now)
  useLayoutEffect(() => {
    setNow(Date.now())
    const tick = () => setNow(Date.now())
    const id = window.setInterval(tick, interval)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [interval, resetOn])
  return now
}

export function useToday() {
  return dayKey(new Date(useNow()))
}
