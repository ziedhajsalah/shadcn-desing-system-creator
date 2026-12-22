import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import type { ColorTokenId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { channel, colorControls, grabChannel } from "./support/colors"
import { openEditor } from "./support/editor"

const unedited = createDesign(currentCatalog, "nova", "Test")
const BLUE = "oklch(0.546 0.215 262.881)"
const NEAR_BLACK = "oklch(0.205 0 0)"

async function openMainColour(page: Page, primary?: string) {
  const light: Partial<Record<ColorTokenId, string>> = primary
    ? { primary }
    : {}
  await openEditor(page, {
    ...unedited,
    tokens: { shared: {}, light, dark: {} },
  })
  return {
    ...colorControls(page, "Main colour"),
    undo: page.getByRole("button", { name: "Undo" }),
    problem: page.getByRole("alert").filter({ hasText: /./ }),
    picker: page.getByRole("dialog", { name: "Main colour" }),
  }
}

/** Selects the text, as a click in the field does, and pastes over it. */
async function paste(page: Page, label: string, text: string) {
  await page.evaluate((copied) => navigator.clipboard.writeText(copied), text)
  await colorControls(page, label).text.click()
  await page.keyboard.press("ControlOrMeta+v")
}

test.describe("pasting", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] })

  for (const [copied, saved] of [
    [" #2563EB;\n", "oklch(0.54615 0.21521 262.881)"],
    ["oklch(54.6% 0.215 262.881deg)", BLUE],
    ["oklch(0.546 0.215 262.881 / .5)", `${BLUE.slice(0, -1)} / 50%)`],
  ] as const) {
    test(`changes the colour at once: ${copied.trim()}`, async ({ page }) => {
      const { text, undo } = await openMainColour(page)
      await paste(page, "Main colour", copied)
      await expect(text).toHaveValue(saved)

      // It is one step, for the design and not for the text field.
      await page.keyboard.press("Control+z")
      await expect(text).toHaveValue(NEAR_BLACK)
      await expect(undo).toHaveAttribute("aria-disabled", "true")
      await page.keyboard.press("Control+y")
      await expect(text).toHaveValue(saved)
    })
  }

  test("says what is wrong with other text, and changes nothing", async ({
    page,
  }) => {
    const { text, undo, problem } = await openMainColour(page)
    await paste(page, "Main colour", "var(--brand)")
    await expect(problem).toBeVisible()
    await expect(text).toHaveAttribute("aria-invalid", "true")
    await expect(undo).toHaveAttribute("aria-disabled", "true")

    await page.keyboard.press("Escape")
    await expect(problem).toBeHidden()
    await expect(text).toHaveValue(NEAR_BLACK)
  })
})

test("typing changes nothing until it is finished", async ({ page }) => {
  const { text, undo, problem } = await openMainColour(page)
  await text.click()
  // A colour too, but not the one that is being typed.
  await page.keyboard.type("#1e40")
  await expect(undo).toHaveAttribute("aria-disabled", "true")
  await page.keyboard.type("a")
  await expect(problem).toBeHidden()
  await page.keyboard.press("Tab")
  await expect(problem).toBeVisible()
  await expect(text).toHaveValue("#1e40a")

  await text.press("End")
  await page.keyboard.type("f")
  await expect(problem).toBeHidden()
  await page.keyboard.press("Enter")
  await expect(text).toHaveValue("oklch(0.42445 0.18087 265.638)")

  // Until Enter the keys were for the text, and now they are for the design.
  await page.keyboard.press("Control+z")
  await expect(text).toHaveValue(NEAR_BLACK)
  await expect(undo).toHaveAttribute("aria-disabled", "true")
})

test("a drag is one step for undo", async ({ page }) => {
  const { swatch, text, undo } = await openMainColour(page, BLUE)
  await swatch.click()
  const dragTo = await grabChannel(page, "Hue", 262.881 / 360)
  await dragTo(0.2)
  await dragTo(0.5)
  await page.mouse.up()
  // The other channels have not moved.
  await expect(text).toHaveValue(/^oklch\(0\.546 0\.215 1(79|80|81)\)$/)

  await undo.click()
  await expect(text).toHaveValue(BLUE)
  await expect(undo).toHaveAttribute("aria-disabled", "true")
})

test("the picker works with the keyboard, also for undo", async ({ page }) => {
  const { swatch, text, undo, picker } = await openMainColour(page, BLUE)
  await swatch.press("Enter")
  await expect(picker).toBeVisible()
  await expect(channel(page, "Lightness")).toBeFocused()

  await page.keyboard.press("Tab")
  const chroma = channel(page, "Chroma")
  for (let repeat = 0; repeat < 5; repeat++) {
    await page.keyboard.down("ArrowLeft")
  }
  await page.keyboard.up("ArrowLeft")
  await page.keyboard.press("PageDown")
  await expect(chroma).toHaveAttribute("aria-valuetext", "0.186")

  // The key that was held down is one step.
  await page.keyboard.press("Control+z")
  await expect(chroma).toHaveAttribute("aria-valuetext", "0.206")
  await page.keyboard.press("Control+z")
  await expect(chroma).toHaveAttribute("aria-valuetext", "0.215")
  await expect(text).toHaveValue(BLUE)
  await expect(undo).toHaveAttribute("aria-disabled", "true")
  await page.keyboard.press("Control+Shift+z")
  await expect(chroma).toHaveAttribute("aria-valuetext", "0.206")
  await expect(chroma).toBeFocused()
  await expect(picker).toBeVisible()

  await page.keyboard.press("Escape")
  await expect(picker).toBeHidden()
  await expect(swatch).toBeFocused()
})

test("a colour keeps its hue on the way through grey", async ({ page }) => {
  const { swatch, text } = await openMainColour(page, BLUE)
  await swatch.click()
  const dragTo = await grabChannel(page, "Chroma", 0.215 / 0.4)
  // Past the end.
  await dragTo(-0.1)
  await expect(text).toHaveValue("oklch(0.546 0 0)")
  await dragTo(0.25)
  await page.mouse.up()
  await expect(text).toHaveValue(/^oklch\(0\.546 0\.\d+ 262\.881\)$/)
})

test("offers the closest colour that a screen can show", async ({ page }) => {
  const { swatch, picker } = await openMainColour(page, "oklch(0.7 0.35 150)")
  await swatch.click()
  await expect(picker).toContainText("They show #00d100")
  await picker.getByRole("button", { name: "Use that" }).click()
  await expect(picker).not.toContainText("Too vivid")
  await expect(picker).toContainText("#00d100")
})

test("reset puts back one colour, and leaves the focus there", async ({
  page,
}) => {
  const { text, reset } = await openMainColour(page, BLUE)
  await reset.click()
  await expect(text).toHaveValue(NEAR_BLACK)
  await expect(text).toBeFocused()
  await expect(reset).toBeHidden()
})
