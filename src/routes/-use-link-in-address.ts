import { useEffect } from "react"

/**
 * Loads the page when someone puts a link into the address of an open editor, and
 * only the part after the `#` is new: to replace a design from another link, or
 * to complete a broken one. The browser itself does not load the page then.
 *
 * After that it is like any other link. The design that is open is saved, and if
 * that fails, the browser asks first.
 *
 * `isLink` gets the part of the address from the `#`.
 */
export function useLinkInAddress(isLink: (hash: string) => boolean): void {
  useEffect(() => {
    // Not for changes that the app makes itself.
    function onHashChange({ oldURL, newURL }: HashChangeEvent) {
      // The address can already be another one: that of a copy that was just saved.
      const { hash } = new URL(newURL)
      if (!isLink(hash)) return
      // This is what stays if the person does not want to leave.
      window.history.replaceState(null, "", oldURL)
      window.location.replace(`/editor${hash}`)
    }
    window.addEventListener("hashchange", onHashChange)
    return () => window.removeEventListener("hashchange", onHashChange)
  }, [isLink])
}
