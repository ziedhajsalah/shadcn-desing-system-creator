/**
 * Lets people use the links and forms in the preview without leaving it. Works
 * for the whole page, so an example cannot forget it, and also in popups.
 *
 * Returns a function that undoes it.
 */
export function stayOnPage(page: Document): () => void {
  const listeners = new AbortController()
  const { signal } = listeners

  page.addEventListener("submit", (event) => event.preventDefault(), { signal })
  // A click with the middle button would open a new tab. It is an "auxclick".
  for (const type of ["click", "auxclick"] as const) {
    page.addEventListener(type, preventLink, { signal })
  }
  return () => listeners.abort()
}

function preventLink(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest("a[href]")) {
    event.preventDefault()
  }
}
