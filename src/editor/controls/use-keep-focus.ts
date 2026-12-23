import { useCallback } from "react"

/**
 * A ref for something that can go away while the focus is in it, such as a reset
 * button. The focus then moves to the element with this id, and not to the top of
 * the page.
 */
export function useKeepFocus(
  nextId: string
): (element: HTMLElement | null) => (() => void) | undefined {
  return useCallback(
    (element) => {
      if (!element) return
      // React calls this just before it takes the element off the page.
      return () => {
        if (!element.contains(document.activeElement)) return
        // Not at once: React does not run `onFocus` in the middle of a change.
        queueMicrotask(() => document.getElementById(nextId)?.focus())
      }
    },
    [nextId]
  )
}
