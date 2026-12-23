import { useEffect, useState } from "react"
import type { ReactNode } from "react"

interface PopupPlaceProps {
  readonly className: string
  /** Gets the element that the portal of the popup has to go into. */
  readonly children: (place: HTMLElement | null) => ReactNode
}

/** The place on the page of a popup that is always open. */
export function PopupPlace({ className, children }: PopupPlaceProps) {
  const [place, setPlace] = useState<HTMLElement | null>(null)
  useEffect(() => (place ? keepTabOrder(place) : undefined), [place])
  return (
    <div
      ref={setPlace}
      className={`**:data-base-ui-focus-guard:hidden ${className}`}
    >
      {children(place)}
    </div>
  )
}

/**
 * Base UI makes the Tab key go from a trigger to its popup and back. It handles the
 * key, puts elements around the popup that catch the focus, and takes what is in
 * the popup out of the tab order when the focus leaves it. Without a trigger,
 * nobody could get in again. With all of that off, Tab goes through the page in
 * order.
 */
function keepTabOrder(place: HTMLElement): () => void {
  const hideFromPopup = (event: Event) => {
    const isOtherKey = event instanceof KeyboardEvent && event.key !== "Tab"
    if (!isOtherKey) event.stopPropagation()
  }
  place.addEventListener("keydown", hideFromPopup, true)
  place.addEventListener("focusout", hideFromPopup, true)
  return () => {
    place.removeEventListener("keydown", hideFromPopup, true)
    place.removeEventListener("focusout", hideFromPopup, true)
  }
}

/**
 * Keeps a popup as it is, whatever someone presses or clicks. For `onOpenChange`
 * next to `open`: without an answer, Base UI waits for `open` to change.
 */
export function stayAsItIs(
  _isOpen: boolean,
  change: { readonly cancel: () => void }
): void {
  change.cancel()
}
