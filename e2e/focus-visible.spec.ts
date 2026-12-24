import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { colorControls } from "./support/colors"
import {
  navItem,
  openEditor,
  openEditorAt,
  openOtherClasses,
} from "./support/editor"
import { findCoveredFocus, findInvisibleFocus } from "./support/focus-look"
import { waitForHydration } from "./support/hydration"
import {
  designCalled,
  designMenu,
  fillStorage,
  openAddress,
  showRadius,
  storeDesigns,
} from "./support/saved-designs"
import { olderDesign } from "./support/older-version"
import { openShare } from "./support/sharing"

const unedited = createDesign(currentCatalog, "nova", "Test")

function controlsOf(page: Page) {
  return {
    home: page.getByRole("link", { name: "Home" }),
    /** The last one before the preview. */
    skipPreview: page.getByRole("button", { name: "Skip the preview" }),
  }
}

test.describe("everything that takes the focus shows it", () => {
  // Nothing has to scroll.
  test.use({ viewport: { width: 1280, height: 2000 } })
  test.setTimeout(60_000)

  test("on the home page", async ({ page }) => {
    await storeDesigns(page, { acme: designCalled("Acme") })
    await page.reload()
    const start = page.getByRole("link", { name: "Start with Nova" })
    await waitForHydration(start)

    expect(await findInvisibleFocus(page, "Tab", start)).toEqual([])
  })

  test("in the bar at the top and in the list on the left", async ({
    page,
  }) => {
    await openEditor(page)
    const reset = page.getByRole("button", { name: "Reset all changes" })

    expect(await findInvisibleFocus(page, "Tab", reset)).toEqual([])
  })

  for (const item of ["Colours", "Radius and spacing", "Fonts", "Shadows"]) {
    test(`in the controls of ${item}`, async ({ page }) => {
      await openEditorAt(page, item)
      await page.locator("#inspector").focus()

      const { skipPreview } = controlsOf(page)
      expect(await findInvisibleFocus(page, "Tab", skipPreview)).toEqual([])
    })
  }

  test("in the controls of a component", async ({ page }) => {
    const { selectPart } = await openEditor(page)
    await selectPart("Button", "Variant outline")
    await openOtherClasses(page)
    await page.locator("#inspector").focus()

    const { skipPreview } = controlsOf(page)
    expect(await findInvisibleFocus(page, "Tab", skipPreview)).toEqual([])
  })

  test("in lists and menus", async ({ page }) => {
    await openEditorAt(page, "Button")
    const inspector = page.locator("#inspector")
    for (const [trigger, role, item] of [
      [inspector.getByRole("combobox", { name: "Part" }), "option", "Size sm"],
      [
        inspector.getByRole("combobox", { name: /^Background/ }),
        "option",
        "Secondary buttons",
      ],
      [designMenu(page), "menuitem", "New design…"],
    ] as const) {
      await trigger.press("Enter")
      const items = page.getByRole(role)
      await expect(items.first()).toBeVisible()
      const end = items.filter({ hasText: item }).first()
      expect(await findInvisibleFocus(page, "ArrowDown", end)).toEqual([])
      await page.keyboard.press("Escape")
      await expect(items).toHaveCount(0)
    }
  })

  test("in what offers a newer version", async ({ page }) => {
    await openEditorAt(page, "Colours", olderDesign("Shop"))
    // The last one before it.
    await page.getByRole("button", { name: "Export" }).focus()
    const decline = page.getByRole("button", { name: "No, thanks" })
    expect(await findInvisibleFocus(page, "Tab", decline)).toEqual([])

    await page.getByRole("button", { name: "See what changes" }).press("Enter")
    const upgrade = page.getByRole("button", { name: "Upgrade", exact: true })
    await expect(upgrade).toBeVisible()
    expect(await findInvisibleFocus(page, "Tab", upgrade)).toEqual([])
  })

  test("in dialogs", async ({ page }) => {
    await openEditorAt(page, "Colours")
    const dialog = page.getByRole("dialog")
    await openShare(page)
    const link = dialog.getByRole("textbox", { name: "Link" })
    await expect(link).toBeVisible()
    expect(await findInvisibleFocus(page, "Tab", link)).toEqual([])
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)

    const copy = dialog.getByRole("button", { name: "Copy command" })
    await page.getByRole("button", { name: "Export" }).press("Enter")
    await expect(copy).toBeVisible()
    expect(await findInvisibleFocus(page, "Tab", copy)).toEqual([])
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)

    await colorControls(page, "Main colour").swatch.press("Enter")
    // Its sliders are all alike. It closes when the focus leaves it, so this looks
    // at one that has two more behind it.
    const chroma = page.getByRole("slider", { name: "Chroma" })
    await expect(chroma).toBeVisible()
    expect(await findInvisibleFocus(page, "Tab", chroma)).toEqual([])
  })
})

test.describe("nothing covers what has the focus", () => {
  test.setTimeout(60_000)
  for (const [width, height] of [
    // As with a zoom of 200%, or in a window that is not tall.
    [1280, 450],
    [390, 700],
  ] as const) {
    test(`at ${width} by ${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await openEditor(page)
      await expectNothingCoveredIn(page, ["Colours", "Button"])
    })

    // The notice above it moves the controls down in a narrow window.
    test(`at ${width} by ${height}, in a design from a link`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height })
      await openEditor(page, unedited)
      await expectNothingCoveredIn(page, ["Colours", "Button"])
    })
  }

  test("on a phone on its side, with a list of warnings", async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 })
    const light = { primary: "oklch(0.9 0.15 98)" }
    const tokens = { shared: {}, light, dark: {} }
    await openEditor(page, { ...unedited, tokens })
    await expect(page.locator("details[open]")).toContainText("Hard to read")
    await expectNothingCoveredIn(page, ["Colours"])
  })

  test("in a narrow window with a notice at the top", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 })
    await storeDesigns(page, { acme: designCalled("Acme") })
    await openAddress(page, "/editor?design=acme")
    const { slider } = await showRadius(page)
    await fillStorage(page)
    await slider.press("ArrowRight")
    await expect(page.getByText("Not saved.")).toBeVisible()

    await expectNothingCoveredIn(page, ["Shadows"])
  })

  // The height decides where the first controls of the panel are when they get the
  // focus. So does what is above them, such as the notice of a shared design.
  for (const list of ["closed", "open"] as const) {
    test(`in a narrow window of any height, with the list of low contrasts ${list}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 700 })
      await openEditorAt(page, "Colours")
      if (list === "open") await page.getByText(/^Low contrast in/).click()
      const light = page
        .getByRole("group", { name: "Colours to edit" })
        .getByRole("button", { name: "Light" })

      const covered: Array<string> = []
      for (let height = 500; height <= 800; height += 20) {
        await page.setViewportSize({ width: 390, height })
        await page.evaluate(() => window.scrollTo(0, 0))
        await navItem(page, "Checkbox").focus()
        const names = await findCoveredFocus(page, "Tab", light)
        covered.push(...names.map((control) => `${control} at ${height}`))
      }
      expect(covered).toEqual([])
    })
  }

  /** Selects each item, and goes to the preview and back. */
  async function expectNothingCoveredIn(
    page: Page,
    items: ReadonlyArray<string>
  ) {
    const { skipPreview } = controlsOf(page)
    for (const item of items) {
      const start = navItem(page, item)
      await start.press("Enter")
      expect(await findCoveredFocus(page, "Tab", skipPreview)).toEqual([])
      expect(await findCoveredFocus(page, "Shift+Tab", start)).toEqual([])
    }
  }
})
