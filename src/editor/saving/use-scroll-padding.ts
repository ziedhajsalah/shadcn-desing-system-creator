import { useEffect } from "react"
import type { RefObject } from "react"

/**
 * For a bar at the top of the window that can come and go. The browser then
 * scrolls what gets the focus to below the bar, not under it.
 */
export function useScrollPadding(bar: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const element = bar.current
    if (!element) return
    const { style } = document.documentElement
    const observer = new ResizeObserver(() => {
      const height = element.offsetHeight
      style.scrollPaddingTop = height > 0 ? `${height}px` : ""
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      style.scrollPaddingTop = ""
    }
  }, [bar])
}
