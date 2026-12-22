import { useEffect, useState } from "react"

/**
 * The value, once it has not changed for a moment, given in milliseconds. For
 * messages that should not follow every key or every step of a drag.
 */
export function useSettled<T>(value: T, pause: number): T {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), pause)
    return () => clearTimeout(timer)
  }, [value, pause])
  return settled
}
