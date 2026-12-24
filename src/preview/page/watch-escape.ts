/**
 * An open list or dialog of Base UI. The ones that are held open are somewhere
 * else on the page. A list that has closed stays, without `data-open`.
 */
const OPEN_POPUP = "body > [data-base-ui-portal] > [data-open]"

/**
 * Tells when someone presses Escape and there is nothing to close: the way out of
 * a page that can have more than a hundred stops for the Tab key.
 *
 * Returns a function that stops it.
 */
export function watchEscape(page: Window, onEscape: () => void): () => void {
  const listeners = new AbortController()
  page.addEventListener(
    "keydown",
    ({ key, isComposing }) => {
      if (key !== "Escape" || isComposing) return
      if (!page.document.querySelector(OPEN_POPUP)) onEscape()
    },
    // On the way down, before the key closes something, and before the lists and
    // dialogs that are always open keep it for themselves.
    { capture: true, signal: listeners.signal }
  )
  return () => listeners.abort()
}
