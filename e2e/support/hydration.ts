import { expect } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"

/** React reports hydration mismatches as console errors or uncaught errors. */
export function collectErrors(page: Page): Array<string> {
  const errors: Array<string> = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  return errors
}

/**
 * A server-rendered element is visible before React takes it over. React marks
 * each element it owns, and is done once the browser has no work left.
 */
export async function waitForHydration(element: Locator, timeout?: number) {
  await expect
    .poll(
      () =>
        element.evaluate((node) =>
          Object.keys(node).some((key) => key.startsWith("__reactFiber$"))
        ),
      { timeout }
    )
    .toBe(true)
  await element.evaluate(
    () => new Promise((resolve) => requestIdleCallback(resolve))
  )
}
