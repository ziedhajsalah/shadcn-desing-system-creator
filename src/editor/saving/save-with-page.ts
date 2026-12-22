import type { Autosave } from "./autosave"

/**
 * Runs the autosave for as long as the page shows the design, and makes sure
 * that closing or reloading the page loses nothing. Returns a function that
 * stops it.
 */
export function saveWithPage(autosave: Autosave, page: Window): () => void {
  const stop = autosave.start()
  const listening = new AbortController()
  const { signal } = listening
  const save = () => void autosave.saveNow()
  /** Another tab may have made room, or have a newer version of the design. */
  const onReturn = () => void autosave.saveNow().then(autosave.catchUp)

  page.addEventListener("pagehide", save, { signal })
  page.document.addEventListener(
    "visibilitychange",
    // On a phone, a page in the background can end without another event.
    () => (page.document.hidden ? save() : onReturn()),
    { signal }
  )
  // From another window, which does not hide this one.
  page.addEventListener("focus", onReturn, { signal })

  page.addEventListener("beforeunload", save, { signal })
  // A listener of its own: the browser runs promises between two listeners, so
  // this one already knows whether the save above worked.
  page.addEventListener(
    "beforeunload",
    (event) => {
      if (autosave.getState().hasUnsavedEdits) event.preventDefault()
    },
    { signal }
  )

  return () => {
    listening.abort()
    stop()
  }
}
