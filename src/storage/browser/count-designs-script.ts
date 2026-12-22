import { KEY_START } from "./browser-design-repository"

/**
 * An expression for a script in the HTML of a page: how many designs `list` will
 * give, or null if the browser blocks the storage. So the page can leave room
 * for them before it shows, long before the rest of the app has loaded.
 */
export const COUNT_DESIGNS_SCRIPT = `(() => {
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(${JSON.stringify(KEY_START)})).length
  } catch {
    return null
  }
})()`
