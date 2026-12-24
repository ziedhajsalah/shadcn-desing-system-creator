import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import type { ColorTokenId } from "@/domain/catalog"
import { findContrastWarnings } from "@/domain/color/contrast-warnings"
import { createDesign } from "@/domain/create-design"
import {
  formatRatio,
  otherBackgrounds,
} from "@/editor/theme/colors/describe-contrast"
import { colorControls } from "./support/colors"
import { openEditor } from "./support/editor"

const unedited = createDesign(currentCatalog, "nova", "Test")
type Colors = Partial<Record<ColorTokenId, string>>

function openColors(page: Page, light: Colors, dark: Colors = {}) {
  return openEditor(page, { ...unedited, tokens: { shared: {}, light, dark } })
}

async function change(page: Page, label: string, color: string) {
  const { text } = colorControls(page, label)
  await text.fill(color)
  await text.press("Enter")
}

function reportOf(page: Page) {
  return {
    own: page.getByRole("group").filter({ hasText: /^Hard to read/ }),
    fromStart: page
      .getByRole("group")
      .filter({ hasText: /^Low contrast in shadcn's own colours/ }),
  }
}

test("a change that makes text hard to read gives a warning", async ({
  page,
}) => {
  await openEditor(page)
  const { own } = reportOf(page)
  await expect(own).toBeHidden()

  await change(page, "Main colour", "#fde047")
  await expect(own.locator("summary")).toHaveText("Hard to read: 2 in light")
  const [links, buttons] = await own.getByRole("listitem").allInnerTexts()
  expect(links).toContain("1.31:1 on")
  expect(links).toContain("Also too low on: Cards, Menus and dialogs.")
  expect(buttons).toContain("Text on main colour")
  expect(buttons).toContain("in light")
  expect(buttons).toContain("1.26:1 on")
  expect(buttons).toContain("needs 4.5:1.")
  expect(buttons).toContain("Seen in: Main buttons and badges.")

  await change(page, "Text on main colour", "#000")
  await expect(own.locator("summary")).toHaveText("Hard to read: 1 in light")
  await colorControls(page, "Main colour").reset.click()
  await expect(own.getByRole("listitem")).toContainText(["Text on main colour"])
})

test("light and dark are both checked, whichever is on screen", async ({
  page,
}) => {
  const { preview, setColorScheme } = await openColors(
    page,
    { primary: "oklch(0.9 0.15 98)" },
    { sidebar: "oklch(0.95 0 0)", card: "oklch(0.95 0 0)" }
  )
  const { own } = reportOf(page)
  for (const scheme of ["dark", "light"] as const) {
    await setColorScheme(scheme)
    await expect(own.locator("summary")).toHaveText(
      /^Hard to read: 2 in light, \d in dark$/
    )
  }

  // A warning leads to its colour, in its mode, also in a closed group.
  const { text } = colorControls(page, "Sidebar text")
  await expect(text).toBeHidden()
  await own.getByRole("button", { name: "Go to Sidebar text in dark" }).click()
  await expect(text).toBeFocused()
  await expect(text).toBeInViewport({ ratio: 1 })
  await expect(preview.locator("html")).toHaveClass("dark")

  await text.fill("#000")
  await text.press("Enter")
  await expect(own).not.toContainText("Sidebar text")
  await own
    .getByRole("button", { name: "Go to Main colour in light" })
    .first()
    .click()
  await expect(colorControls(page, "Main colour").text).toBeFocused()
  await expect(preview.locator("html")).toHaveClass("")
})

for (const { id, label, tokens } of currentCatalog.styles) {
  test(`an unedited design of ${label} only has the quiet note`, async ({
    page,
  }) => {
    // It differs between the styles, because some have a colour behind fields.
    const { fromStart: warnings } = findContrastWarnings(tokens, tokens, id)
    await openEditor(page, createDesign(currentCatalog, id, "Test"))
    const { own, fromStart } = reportOf(page)

    await expect(fromStart.locator("summary")).toHaveText(
      `Low contrast in shadcn's own colours: ${warnings.length}`
    )
    await expect(own).toBeHidden()
    await fromStart.locator("summary").click()
    const items = fromStart.getByRole("listitem")
    await expect(items).toHaveCount(warnings.length)
    for (const [index, warning] of warnings.entries()) {
      const ratio = formatRatio(warning.worst.ratio)
      for (const text of [ratio, ...otherBackgrounds(warning)]) {
        await expect(items.nth(index)).toContainText(text)
      }
    }
  })
}

test("low contrast that shadcn has itself is a quiet note", async ({
  page,
}) => {
  await openEditor(page)
  const { own, fromStart } = reportOf(page)
  await expect(own).toBeHidden()
  await expect(fromStart.locator("summary")).toHaveText(
    "Low contrast in shadcn's own colours: 2"
  )
  await expect(fromStart.getByRole("listitem").first()).toBeHidden()
  await fromStart.locator("summary").click()
  await expect(fromStart.getByRole("listitem")).toContainText([
    "Muted text",
    "Errors and deleting",
  ])

  await expect(fromStart).not.toContainText("your change")

  // It is the person's own as soon as the colour is, and it says how it began.
  await fromStart.getByRole("button", { name: "Go to Muted text" }).click()
  await change(page, "Muted text", "oklch(0.57 0 0)")
  await expect(own.getByRole("listitem")).toContainText("before your change.")
  await expect(fromStart.getByRole("listitem")).toHaveCount(1)
})

test("screen readers hear about it once someone stops", async ({ page }) => {
  await page.clock.install()
  await openEditor(page)
  await page.clock.pauseAt(new Date(Date.now() + 60_000))
  const { own } = reportOf(page)
  const announced = page.getByRole("status").filter({ hasText: /Hard to/ })

  await change(page, "Main colour", "#fde047")
  await expect(own).toContainText("Hard to read: 2 in light")
  await page.clock.runFor(900)
  await expect(announced).toHaveCount(0)
  await change(page, "Text on main colour", "#000")
  await expect(own).toContainText("Hard to read: 1 in light")
  await page.clock.runFor(900)
  await expect(announced).toHaveCount(0)
  await page.clock.runFor(200)
  await expect(announced).toHaveText("Hard to read: 1 in light")
})
