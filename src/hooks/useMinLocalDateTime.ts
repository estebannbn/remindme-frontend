import { useEffect, useState } from 'react'
import { formatLocalDateTimeMinute } from '../utils/localDateTime'

export function useMinLocalDateTime(): string {
  const [minDateTime, setMinDateTime] = useState(() =>
    formatLocalDateTimeMinute(new Date()),
  )

  useEffect(() => {
    const interval = window.setInterval(() => {
      setMinDateTime(formatLocalDateTimeMinute(new Date()))
    }, 15_000)
    return () => window.clearInterval(interval)
  }, [])

  return minDateTime
}
