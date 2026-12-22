import { expect, test } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"

const routes = [
  { path: "/", heading: "shadcn design system creator", serverRendered: true },
  { path: "/editor", heading: "Editor", serverRendered: false },
  { path: "/preview", heading: "Preview", serverRendered: false },
]

for (const { path, heading, serverRendered } of routes) {
  test(`${path} opens without errors`, async ({ page }) => {
    const errors = collectErrors(page)

    const response = await page.goto(path)
    const title = page.getByRole("heading", { level: 1, name: heading })
    await expect(title).toBeVisible()
    await waitForHydration(title)

    expect(response?.status()).toBe(200)
    expect(errors).toEqual([])
  })

  test(`${path} is ${serverRendered ? "" : "not "}server-rendered`, async ({
    request,
  }) => {
    const html = await (await request.get(path)).text()

    expect(html.includes(`${heading}</h1>`)).toBe(serverRendered)
  })
}

/** React reports hydration mismatches as console errors or uncaught errors. */
function collectErrors(page: Page): Array<string> {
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
async function waitForHydration(element: Locator) {
  await expect
    .poll(() =>
      element.evaluate((node) =>
        Object.keys(node).some((key) => key.startsWith("__reactFiber$"))
      )
    )
    .toBe(true)
  await element.evaluate(
    () => new Promise((resolve) => requestIdleCallback(resolve))
  )
}
