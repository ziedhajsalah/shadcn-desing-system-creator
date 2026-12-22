import { expect, test } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"
import { countCompiles, navItem, openEditor } from "./support/editor"
import {
  findFont,
  fontsReady,
  readUsedFonts,
  watchFontFiles,
  withFonts,
} from "./support/fonts"

const GEIST = "geist-latin-wght-normal.woff2"

test("heading, body and code each get their own font", async ({ page }) => {
  const files = watchFontFiles(page)
  const compiles = await countCompiles(page)
  const { preview } = await openFonts(page)
  await page.getByRole("button", { name: "Dashboard" }).click()
  await fontsReady(preview)
  const compilesBefore = await compiles()
  expect(compilesBefore).toBeGreaterThan(0)
  const title = preview.getByRole("heading", { name: "Overview" })
  const button = preview.getByRole("button", { name: "New order" })
  const code = preview.getByRole("rowheader", { name: "1048" })

  await choose(page, "Heading", "Playfair Display")
  await expect(title).toHaveCSS("font-family", /^"Playfair Display Variable"/)
  await expect(button).toHaveCSS("font-family", /^"Geist Variable"/)
  await expect(code).toHaveCSS("font-family", /^ui-monospace/)

  await choose(page, "Body", "Figtree")
  await expect(button).toHaveCSS("font-family", /^"Figtree Variable"/)
  await expect(title).toHaveCSS("font-family", /^"Playfair Display Variable"/)
  await expect(code).toHaveCSS("font-family", /^ui-monospace/)

  await choose(page, "Code", "JetBrains Mono")
  await expect(code).toHaveCSS("font-family", /^"JetBrains Mono Variable"/)
  await expect(title).toHaveCSS("font-family", /^"Playfair Display Variable"/)
  await expect(button).toHaveCSS("font-family", /^"Figtree Variable"/)

  // What the browser really drew and downloaded.
  await fontsReady(preview)
  expect(await readUsedFonts(page, ["h1", "h1 + p", "th.font-mono"])).toEqual([
    [{ name: "Playfair Display", isWebFont: true }],
    [{ name: "Figtree", isWebFont: true }],
    [{ name: "JetBrains Mono", isWebFont: true }],
  ])
  expect(files()).toEqual([
    "figtree-latin-wght-normal.woff2",
    GEIST,
    "jetbrains-mono-latin-wght-normal.woff2",
    "playfair-display-latin-wght-normal.woff2",
  ])
  expect(await compiles()).toBe(compilesBefore)
})

test("looking at the fonts does not download them", async ({ page }) => {
  const files = watchFontFiles(page)
  const { preview } = await openFonts(page)

  for (const [label, count] of [
    ["Heading", 27],
    ["Body", 26],
    ["Code", 3],
  ] as const) {
    await selectFor(page, label).click()
    const options = page.getByRole("option")
    await expect(options).toHaveCount(count)
    await options.last().hover()
    await page.evaluate(async () => {
      await document.fonts.ready
    })
    await page.keyboard.press("Escape")
    await expect(options).toHaveCount(0)
  }
  await fontsReady(preview)

  expect(files()).toEqual([GEIST])
})

test("the lists have the fonts by type", async ({ page }) => {
  await openFonts(page)

  await selectFor(page, "Heading").click()
  await expect(page.getByRole("option").first()).toHaveText("Same as body")
  for (const [type, count] of [
    ["Sans serif", 17],
    ["Serif", 7],
    ["Monospace", 2],
  ] as const) {
    const group = page.getByRole("group", { name: type, exact: true })
    await expect(group.getByRole("option")).toHaveCount(count)
  }
  await page.keyboard.press("Escape")

  await selectFor(page, "Code").click()
  await expect(page.getByRole("option")).toHaveText([
    "System default",
    "JetBrains Mono",
    "Geist Mono",
  ])
})

test("the heading follows the body until it has its own font", async ({
  page,
}) => {
  const { preview } = await openFonts(page)
  await page.getByRole("button", { name: "Dashboard" }).click()
  const title = preview.getByRole("heading", { name: "Overview" })
  await expect(chosen(page, "Heading")).toHaveText("Same as body")

  await choose(page, "Body", "Lora")
  await expect(title).toHaveCSS("font-family", /^"Lora Variable"/)

  await choose(page, "Heading", "Oxanium")
  await expect(title).toHaveCSS("font-family", /^"Oxanium Variable"/)
  await choose(page, "Heading", "Same as body")
  await expect(title).toHaveCSS("font-family", /^"Lora Variable"/)
})

test("a choice is one undo step, and can be reset", async ({ page }) => {
  const { sample } = await openFonts(page)
  const button = sample("button/default/default")
  const undo = page.getByRole("button", { name: "Undo" })
  const reset = page.getByRole("button", { name: "Reset", exact: true })
  const body = selectFor(page, "Body")
  const item = navItem(page, "Fonts")

  await choose(page, "Body", "Lora")
  await expect(button).toHaveCSS("font-family", /^"Lora Variable"/)
  await expect(item).toContainText("changed")
  await undo.click()
  await expect(chosen(page, "Body")).toHaveText("Geist")
  await expect(button).toHaveCSS("font-family", /^"Geist Variable"/)
  await expect(undo).toHaveAttribute("aria-disabled", "true")
  await expect(item).not.toContainText("changed")

  await choose(page, "Body", "Lora")
  await choose(page, "Code", "Geist Mono")
  await page.getByRole("button", { name: "Reset Body" }).click()
  await expect(chosen(page, "Body")).toHaveText("Geist")
  await expect(body).toBeFocused()
  await expect(chosen(page, "Code")).toHaveText("Geist Mono")
  await reset.click()
  await expect(chosen(page, "Code")).toHaveText("System default")
  await expect(item).not.toContainText("changed")

  // Back at the start by hand is the same as never changed.
  await choose(page, "Code", "Geist Mono")
  await choose(page, "Code", "System default")
  await expect(reset).toHaveAttribute("aria-disabled", "true")
})

test("a font can be chosen with the keyboard", async ({ page }) => {
  await openFonts(page)
  const body = selectFor(page, "Body")

  await body.press("Enter")
  await expect(
    page.getByRole("option", { name: "Geist" }).first()
  ).toBeFocused()
  await page.keyboard.type("lora")
  await expect(page.getByRole("option", { name: "Lora" })).toBeFocused()
  await page.keyboard.press("Enter")

  await expect(chosen(page, "Body")).toHaveText("Lora")
  await expect(body).toBeFocused()
})

test("a font that is not in the list is shown and kept", async ({ page }) => {
  const other =
    "'Comic Neue', 'Comic Sans MS', 'Chalkboard SE', 'Comic Relief', cursive"
  await openFonts(
    page,
    withFonts({ "font-sans": other, "font-mono": findFont("inter").value })
  )
  const body = selectFor(page, "Body")
  const notListed = /This font is not in the list/
  await expect(chosen(page, "Body")).toHaveText(other)
  await expect(body).toHaveAccessibleDescription(notListed)
  // It is longer than the panel is wide.
  const { width } = page.viewportSize() ?? { width: 0 }
  const box = await body.boundingBox()
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThan(width)
  // The catalog has it, only not for code.
  await expect(chosen(page, "Code")).toHaveText("Inter")
  await expect(selectFor(page, "Code")).not.toHaveAccessibleDescription(
    notListed
  )

  await body.click()
  await expect(page.getByRole("option", { selected: true })).toHaveText(other)
  await page.keyboard.press("Escape")
  await expect(chosen(page, "Body")).toHaveText(other)
  const undo = page.getByRole("button", { name: "Undo" })
  await expect(undo).toHaveAttribute("aria-disabled", "true")

  await choose(page, "Body", "Lora")
  await expect(body).not.toHaveAccessibleDescription(notListed)
  await undo.click()
  await expect(chosen(page, "Body")).toHaveText(other)
})

test("says so when a font does not load", async ({ page }) => {
  await page.route("**/*lora-latin*", (route) => route.abort())
  const { preview } = await openFonts(page)
  const body = selectFor(page, "Body")
  const notice = page.getByRole("status").filter({ hasText: "did not load" })

  await choose(page, "Body", "Lora")
  await expect(notice).toHaveCount(1)
  await expect(body).toHaveAccessibleDescription(/This font did not load/)
  await choose(page, "Body", "Inter")
  await expect(notice).toHaveCount(0)
  await choose(page, "Body", "Lora")
  await expect(notice).toHaveCount(1)

  // A page that loads again tries again.
  await page.unroute("**/*lora-latin*")
  await preview.locator("html").evaluate(() => window.location.reload())
  await expect(notice).toHaveCount(0)
  await expect(chosen(page, "Body")).toHaveText("Lora")
})

type FontLabel = "Heading" | "Body" | "Code"

async function openFonts(...args: Parameters<typeof openEditor>) {
  const editor = await openEditor(...args)
  await editor.select("Fonts")
  return editor
}

function selectFor(page: Page, label: FontLabel): Locator {
  return page.getByRole("combobox", { name: label })
}

/** What the select shows, without its arrow. */
function chosen(page: Page, label: FontLabel): Locator {
  return selectFor(page, label).locator("[data-slot=select-value]")
}

async function choose(
  page: Page,
  label: FontLabel,
  font: string
): Promise<void> {
  await selectFor(page, label).click()
  await page.getByRole("option", { name: font, exact: true }).click()
  // The list fades out. Until then, a second one would have the same fonts.
  await expect(page.getByRole("option")).toHaveCount(0)
}
