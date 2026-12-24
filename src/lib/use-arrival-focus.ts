import { useEffect } from "react"
import type { RefObject } from "react"

/** Whether a page with such an element has gone since the browser loaded the app. */
let hasLeftPage = false

/**
 * Gives an element the focus when its page comes in place of another one, without
 * a page load. What had the focus is gone then, and nothing would tell a screen
 * reader that there is something new. After a page load the browser starts at the
 * top, as always.
 *
 * `isArrival` is false for an element that is not the one to start at this time.
 */
export function useArrivalFocus(
  target: RefObject<HTMLElement | null>,
  isArrival = true
): void {
  useEffect(() => {
    const element = target.current
    if (isArrival && hasLeftPage && document.activeElement === document.body) {
      element?.focus({ preventScroll: true })
    }
    return () => {
      // It is still there when React only runs this twice, in development.
      if (!element?.isConnected) hasLeftPage = true
    }
  }, [target, isArrival])
}
