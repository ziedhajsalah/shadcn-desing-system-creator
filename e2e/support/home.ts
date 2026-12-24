import type { Page } from "@playwright/test"
import { waitForHydration } from "./hydration"

export function contentsOf(page: Page) {
  return {
    title: page.getByRole("heading", { level: 1 }),
    start: page.getByRole("link", { name: "Start with Nova" }),
    designs: page.getByRole("region", { name: "Your designs" }),
  }
}

/** All that the page shows of one style. */
export function cardOf(page: Page, label: string) {
  return page
    .getByRole("listitem")
    .filter({ has: page.getByRole("link", { name: `Start with ${label}` }) })
}

export async function openHome(page: Page) {
  await page.goto("/")
  await waitForHydration(contentsOf(page).title)
}

/**
 * Where the visible parts of the page are, without the designs themselves, and
 * without what is in the pictures.
 */
export async function readLayout(page: Page) {
  return page.evaluate(() =>
    [
      ...document.querySelectorAll(
        "main :is(h1, h2, h3, p, ul, button, [inert])"
      ),
    ]
      .filter((element) => element.checkVisibility())
      .filter((element) => !element.parentElement?.closest("[inert]"))
      .map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect()
        const text = element.matches("ul, [inert]")
          ? element.tagName
          : element.textContent
        return [text, x, y, width, height].join(" ")
      })
  )
}

/** Waits until no text on the page needs a font that is still loading. */
export async function fontsLoaded(page: Page) {
  await page.evaluate(() => document.fonts.ready)
}
