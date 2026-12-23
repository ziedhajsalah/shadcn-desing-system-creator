import { flushSync } from "react-dom"

/**
 * Makes a change, and scrolls the page as far as the element has moved. In a
 * narrow window the controls are above the preview, and those of another part can
 * be much longer. What someone has just clicked must stay under their finger.
 */
export function keepInPlace(element: Element, change: () => void) {
  const before = element.getBoundingClientRect().top
  flushSync(change)
  window.scrollBy(0, element.getBoundingClientRect().top - before)
}
