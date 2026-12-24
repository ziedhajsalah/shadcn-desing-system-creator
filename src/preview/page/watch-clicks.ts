import { HAS_RULE_NAME } from "./find-rule-names"

/** In pixels. When the pointer moves further, someone is selecting text. */
const STILL = 10

/**
 * Tells which element a person clicked, once for each click. The elements still
 * get the click and do what they always do.
 *
 * With a mouse or a finger, that is the element under the pointer when it went
 * down. The browser's own click event does not always tell: a select opens its
 * list under the pointer, so the click lands on the list, and a disabled one gets
 * no click at all.
 *
 * Returns a function that stops it.
 */
export function watchClicks(
  page: Document,
  onClick: (element: Element) => void
): () => void {
  const listeners = new AbortController()
  // On the way down, before a component can stop the event.
  const options = { capture: true, signal: listeners.signal }
  let pressed: { element: Element; x: number; y: number } | null = null

  page.addEventListener(
    "pointerdown",
    (event) => {
      const element = findElementAt(event)
      const isClick = event.isPrimary && event.button === 0
      const { clientX: x, clientY: y } = event
      pressed = isClick && element ? { element, x, y } : null
    },
    options
  )
  page.addEventListener(
    "pointerup",
    ({ clientX, clientY }) => {
      if (
        pressed &&
        Math.hypot(clientX - pressed.x, clientY - pressed.y) < STILL
      ) {
        onClick(pressed.element)
      }
      pressed = null
    },
    options
  )
  page.addEventListener(
    "click",
    ({ detail, target }) => {
      // Enter or Space. Those clicks have no count, and go to the element with
      // the focus. Others without a count do not come from a person: Enter in a
      // form also clicks its button, and a checkbox clicks a hidden field.
      if (detail === 0 && target instanceof Element && hasFocus(target)) {
        onClick(target)
      }
    },
    options
  )
  return () => listeners.abort()
}

/**
 * The innermost element under the pointer. The browser skips the ones that let
 * clicks through, such as disabled buttons and icons, and people do not.
 */
function findElementAt({
  target,
  clientX,
  clientY,
}: PointerEvent): Element | null {
  if (!(target instanceof Element)) return null
  const skipped = [...target.querySelectorAll(HAS_RULE_NAME)].filter(
    (element) => {
      const { left, right, top, bottom } = element.getBoundingClientRect()
      return (
        left <= clientX &&
        clientX <= right &&
        top <= clientY &&
        clientY <= bottom &&
        getComputedStyle(element).pointerEvents === "none"
      )
    }
  )
  return skipped.at(-1) ?? target
}

function hasFocus(element: Element): boolean {
  return element === element.ownerDocument.activeElement
}
