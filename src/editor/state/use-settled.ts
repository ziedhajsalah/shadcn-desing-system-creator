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

/** In milliseconds: longer than between two keys, for most people. */
const TYPING_PAUSE = 400

/**
 * A problem with what someone types, once it has not changed for a moment. While
 * they type a class name, nearly every letter on the way is a problem of its own.
 */
export function useSettledProblem<T>(problem: T | null): T | null {
  const settled = useSettled(problem, problem ? TYPING_PAUSE : 0)
  return problem && settled
}
