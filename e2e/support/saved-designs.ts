import { expect } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { FIRST_LOAD, navItem } from "./editor"

const KEY_START = "shadcn-design-system-creator/design/"

/** An unedited design with this name. */
export function designCalled(name: string): DesignSystem {
  return createDesign(currentCatalog, "nova", name)
}

/** The text in the browser's storage for a design that was saved this long ago. */
export function recordOf(design: unknown, minutesAgo = 1): string {
  const changedAt = new Date(Date.now() - minutesAgo * 60_000).toISOString()
  return JSON.stringify({ revision: `r${minutesAgo}`, changedAt, design })
}

/**
 * Puts these texts into the storage before the page opens, by the id of the
 * design. The first design in the list was changed last.
 */
export async function storeDesigns(
  page: Page,
  designs: Readonly<Record<string, DesignSystem | string>>
) {
  const entries = Object.entries(designs).map(([id, design], index) => [
    KEY_START + id,
    typeof design === "string" ? design : recordOf(design, index + 1),
  ])
  // The home page never changes the storage.
  await page.goto("/")
  await page.evaluate((items) => {
    for (const [key = "", text = ""] of items) localStorage.setItem(key, text)
  }, entries)
}

/**
 * Opens an address of the editor, and waits for the design or for the message
 * that it cannot be opened. It does not wait for the preview.
 */
export async function openAddress(page: Page, address: string) {
  await page.goto(address)
  await waitForDesign(page)
}

export async function reload(page: Page) {
  await page.reload()
  await waitForDesign(page)
}

async function waitForDesign(page: Page) {
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({
    timeout: FIRST_LOAD,
  })
}

/**
 * Opens the controls of the radius, which these tests use for their edits. A
 * page that has loaded shows the first section, and so does a design that was
 * opened from the menu.
 */
export async function showRadius(page: Page) {
  await navItem(page, "Radius and spacing").click()
  return {
    radius: page.getByRole("textbox", { name: "Radius" }),
    slider: page.getByRole("slider", { name: "Radius" }),
  }
}

/** Edits the design with a key on the slider. The radius starts at 10. */
export async function changeRadius(page: Page, key: string) {
  const { slider } = await showRadius(page)
  await slider.press(key)
}

export async function expectRadius(page: Page, value: string) {
  const { radius } = await showRadius(page)
  await expect(radius).toHaveValue(value)
}

/** The texts in the storage, by the id of the design. */
export async function storedTexts(page: Page): Promise<Record<string, string>> {
  const items = await page.evaluate(() => ({ ...localStorage }))
  return Object.fromEntries(
    Object.entries(items)
      .filter(([key]) => key.startsWith(KEY_START))
      .map(([key, text]) => [key.slice(KEY_START.length), String(text)])
  )
}

/** The names in the storage, in alphabetical order. */
export async function storedNames(page: Page): Promise<Array<string>> {
  const texts = Object.values(await storedTexts(page))
  return texts.map((text) => JSON.parse(text).design.name as string).sort()
}

/** The button with the name of the design. It opens the menu. */
export function designMenu(page: Page): Locator {
  return page.getByRole("button", { name: /^Design:/ })
}

/** Opens the menu at the name of the design, and chooses something in it. */
export async function chooseInMenu(page: Page, item: string | RegExp) {
  await designMenu(page).click()
  await page.getByRole("menuitem", { name: item }).click()
}

/** Makes a new design from the menu, which leads to the styles to choose from. */
export async function startNew(page: Page, style = "Nova") {
  await chooseInMenu(page, "New design…")
  await chooseStyle(page, style)
}

/** Starts a design on the home page. */
export async function chooseStyle(page: Page, style: string) {
  await page.getByRole("link", { name: `Start with ${style}` }).click()
  await expect(designMenu(page)).toContainText("My design", {
    timeout: FIRST_LOAD,
  })
}

export async function renameTo(page: Page, name: string) {
  await chooseInMenu(page, "Rename…")
  await page.getByRole("textbox", { name: "Name" }).fill(name)
  await page.keyboard.press("Enter")
}

/**
 * From now on, only what the page does when it ends can save an edit. The design
 * must be open.
 */
export async function stopTimers(page: Page) {
  await page.evaluate(() => {
    window.setTimeout = (() => 0) as unknown as typeof window.setTimeout
  })
}

/** Works as a browser that blocks cookies does. Call it before opening a page. */
export async function blockStorage(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Access is denied.", "SecurityError")
      },
    })
  })
}

/** Leaves too little room for even one more design. */
export async function fillStorage(page: Page) {
  await page.evaluate(() => {
    let filler = "x"
    for (let size = 2 ** 22; size >= 1; size /= 2) {
      try {
        localStorage.setItem("filler", filler + "x".repeat(size))
        filler += "x".repeat(size)
      } catch {
        // Too much. Try half of that.
      }
    }
  })
}
