import { useLayoutEffect, useRef } from "react"
import type { PreviewSelection } from "@/preview/protocol"

/**
 * Something else starts at its top, wherever the last page was scrolled to. But
 * when a click is the reason, the clicked element stays under the pointer, as far
 * as the page can scroll.
 *
 * Returns a function to call with an element that was clicked.
 */
export function useScrollPosition(
  /** Names what the page shows. */
  shown: string,
  selection: PreviewSelection
): (clicked: Element) => void {
  const clicked = useRef<{ element: Element; top: number } | null>(null)

  useLayoutEffect(() => {
    const last = clicked.current
    if (last?.element.isConnected) {
      window.scrollBy(0, topOf(last.element) - last.top)
    } else {
      window.scrollTo(0, 0)
    }
  }, [shown])

  // Every click is answered with a selection, also when the page stays the same.
  useLayoutEffect(() => {
    clicked.current = null
  }, [selection])

  return (element) => {
    clicked.current = { element, top: topOf(element) }
  }
}

function topOf(element: Element): number {
  return element.getBoundingClientRect().top
}
