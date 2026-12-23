import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import {
  navItem,
  openEditorAt,
  openOtherClasses,
  panelField,
} from "./support/editor"
import { watchRenders } from "./support/rendered-components"
import { chooseInMenu } from "./support/saved-designs"

const unedited = createDesign(currentCatalog, "nova", "Test")

function openRadius(page: Page, design = unedited) {
  return openEditorAt(page, "Radius and spacing", design)
}

function controlsOf(page: Page) {
  return {
    undo: page.getByRole("button", { name: "Undo" }),
    redo: page.getByRole("button", { name: "Redo" }),
    radius: page.getByRole("textbox", { name: "Radius" }),
    radiusSlider: page.getByRole("slider", { name: "Radius" }),
    classes: panelField(page, "Other classes"),
  }
}

test("the buttons undo and redo every kind of edit", async ({ page }) => {
  const { sample, selectPart } = await openRadius(page)
  const { undo, redo, radiusSlider } = controlsOf(page)
  const button = sample("button/default/lg")
  await expect(undo).toHaveAttribute("aria-disabled", "true")
  await expect(redo).toHaveAttribute("aria-disabled", "true")

  await radiusSlider.press("Home")
  await selectPart("Button", "Size lg")
  await panelField(page, "Height in pixels").fill("56")
  await page.keyboard.press("Enter")
  await expect(button).toHaveCSS("height", "56px")

  await undo.click()
  await expect(button).toHaveCSS("height", "36px")
  await expect(button).toHaveCSS("border-radius", "0px")
  await undo.click()
  await expect(button).toHaveCSS("border-radius", "10px")
  await expect(undo).toHaveAttribute("aria-disabled", "true")
  // It can no longer do anything, and the keyboard keeps its place.
  await expect(undo).toBeFocused()

  await redo.click()
  await redo.click()
  await expect(button).toHaveCSS("height", "56px")
  await expect(button).toHaveCSS("border-radius", "0px")
  await expect(redo).toHaveAttribute("aria-disabled", "true")
})

for (const [undoKey, redoKey] of [
  ["Control+z", "Control+Shift+z"],
  ["Control+z", "Control+y"],
  ["Meta+z", "Meta+Shift+z"],
] as const) {
  test(`${undoKey} undoes and ${redoKey} redoes`, async ({ page }) => {
    await openRadius(page)
    const { radius, radiusSlider } = controlsOf(page)
    await radiusSlider.press("ArrowRight")
    await radiusSlider.press("ArrowRight")
    await expect(radius).toHaveValue("12")

    await page.keyboard.press(undoKey)
    await expect(radius).toHaveValue("11")
    await page.keyboard.press(undoKey)
    await expect(radius).toHaveValue("10")
    await page.keyboard.press(redoKey)
    await page.keyboard.press(redoKey)
    await expect(radius).toHaveValue("12")
  })
}

test("the keys also work after a click in the preview", async ({ page }) => {
  const { preview, sample } = await openRadius(page)
  const { radiusSlider } = controlsOf(page)
  const button = sample("button/outline/default")
  await radiusSlider.press("ArrowRight")

  // Also in a page that has loaded again.
  await sample("button/default/default").evaluate((node) => {
    node.id = "before-reload"
  })
  await preview.locator("html").evaluate(() => window.location.reload())
  await expect(preview.locator("#before-reload")).toHaveCount(0)
  await button.click()
  await expect(button).toHaveCSS("border-radius", "11px")

  await page.keyboard.press("Control+z")
  await expect(button).toHaveCSS("border-radius", "10px")
})

test("the keys do nothing behind an open dialog", async ({ page }) => {
  await openRadius(page)
  const { radius, radiusSlider } = controlsOf(page)
  await radiusSlider.press("ArrowRight")
  await page.getByRole("button", { name: "Export" }).click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Control+z")
  await page.keyboard.press("Escape")

  await chooseInMenu(page, "Delete this design…")
  await expect(page.getByRole("alertdialog")).toBeVisible()
  await page.keyboard.press("Control+z")
  await page.keyboard.press("Escape")

  await expect(radius).toHaveValue("11")
})

test.describe("one step", () => {
  test("is a drag of a slider", async ({ page }) => {
    const { sample } = await openRadius(page)
    const { undo, radius, radiusSlider } = controlsOf(page)
    const box = await radiusSlider.locator("..").boundingBox()
    if (!box) throw new Error("The slider is not visible.")
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]

    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 90, y, { steps: 30 })
    await expect(radius).toHaveValue("20")
    await page.mouse.up()

    await undo.click()
    await expect(radius).toHaveValue("10")
    await expect(sample("button/default/default")).toHaveCSS(
      "border-radius",
      "10px"
    )
    await expect(undo).toHaveAttribute("aria-disabled", "true")
  })

  test("is holding down an arrow key", async ({ page }) => {
    await openRadius(page)
    const { undo, radius, radiusSlider } = controlsOf(page)

    for (const control of [radiusSlider, radius]) {
      await control.focus()
      for (let repeat = 0; repeat < 5; repeat++) {
        await page.keyboard.down("ArrowUp")
      }
      await page.keyboard.up("ArrowUp")
      await expect(radius).toHaveValue("15")
      await undo.click()
      await expect(radius).toHaveValue("10")
      await expect(undo).toHaveAttribute("aria-disabled", "true")
    }
  })

  test("is typing in a text field", async ({ page }) => {
    const { select } = await openRadius(page)
    const { undo, radius, classes } = controlsOf(page)

    await radius.press("Control+a")
    await radius.pressSequentially("24")
    await undo.click()
    await expect(radius).toHaveValue("10")

    await select("Button")
    await openOtherClasses(page)
    const before = await classes.inputValue()
    await classes.press("Control+End")
    await classes.pressSequentially(" underline italic")
    await undo.click()
    await expect(classes).toHaveValue(before)
    await expect(undo).toHaveAttribute("aria-disabled", "true")
  })
})

test("while someone types, the keys take back the typing", async ({ page }) => {
  const { select } = await openRadius(page)
  const { undo, classes } = controlsOf(page)
  await page.getByRole("slider", { name: "Radius" }).press("ArrowRight")
  await select("Button")
  await openOtherClasses(page)
  const before = await classes.inputValue()

  // A field that only has the focus leaves the keys to the design.
  await classes.focus()
  await page.keyboard.press("Control+z")
  await expect(navItem(page, "Radius and spacing")).not.toContainText("changed")
  await page.keyboard.press("Control+y")
  await expect(navItem(page, "Radius and spacing")).toContainText("changed")

  await classes.fill("h-8")
  await page.keyboard.press("Control+End")
  await page.keyboard.type(" p-4")
  await page.keyboard.press("Control+z")
  await expect(classes).toHaveValue(/^h-8/)
  await expect(classes).not.toHaveValue("h-8 p-4")
  await expect(navItem(page, "Radius and spacing")).toContainText("changed")

  // Once the field is left, the typing is one step of the design.
  await page.getByRole("combobox", { name: "Part" }).focus()
  await page.keyboard.press("Control+z")
  await expect(classes).toHaveValue(before)
  await page.keyboard.press("Control+z")
  await expect(undo).toHaveAttribute("aria-disabled", "true")
})

test.describe("reset", () => {
  test("puts back one section or component, and can be undone", async ({
    page,
  }) => {
    const { select, selectPart } = await openRadius(page, {
      ...unedited,
      tokens: {
        shared: { radius: "1rem", spacing: "0.3rem" },
        light: { primary: "#ff0000" },
        dark: {},
      },
      rules: { "cn-button-size-lg": "h-14", "cn-badge": "underline" },
    })
    const { undo, radius } = controlsOf(page)
    const reset = page.getByRole("button", { name: "Reset", exact: true })
    const resetParts = page.getByRole("button", { name: "Reset all parts" })
    const height = panelField(page, "Height in pixels")

    await reset.click()
    await expect(radius).toHaveValue("10")
    await expect(page.getByRole("textbox", { name: "Spacing" })).toHaveValue(
      "4"
    )
    await expect(reset).toHaveAttribute("aria-disabled", "true")
    await undo.click()
    await expect(radius).toHaveValue("16")

    await selectPart("Button", "Size lg")
    await resetParts.click()
    // The usual spacing is 4 pixels, and here it is 4.8.
    await expect(height).toHaveValue("43.2")
    await expect(navItem(page, "Badge")).toContainText("changed")
    await undo.click()
    await expect(height).toHaveValue("67.2")

    // The colour has no section here, and it is still there.
    await select("Badge")
    await resetParts.click()
    await expect(
      page.getByRole("button", { name: "Reset all changes" })
    ).toHaveAttribute("aria-disabled", "false")
  })

  test("puts back one value, and leaves the focus there", async ({ page }) => {
    const { select } = await openRadius(page)
    const { undo, radius, radiusSlider, classes } = controlsOf(page)
    await radiusSlider.press("End")
    await page.getByRole("button", { name: "Reset Radius" }).click()
    await expect(radius).toHaveValue("10")
    await expect(radius).toBeFocused()

    await select("Button")
    await openOtherClasses(page)
    const before = await classes.inputValue()
    await classes.fill("underline")
    const resetPart = page.getByRole("button", { name: "Reset this part" })
    await resetPart.click()
    await expect(classes).toHaveValue(before)
    await expect(resetPart).toBeFocused()

    await undo.click()
    await expect(classes).toHaveValue("underline")
  })

  test("of everything removes every change, and can be undone", async ({
    page,
  }) => {
    const { sample, select } = await openRadius(page)
    const { undo, radius, radiusSlider, classes } = controlsOf(page)
    const button = sample("button/default/default")
    const items = page.getByRole("navigation").getByRole("listitem")
    await radiusSlider.press("Home")
    await select("Button")
    await openOtherClasses(page)
    const before = await classes.inputValue()
    await classes.fill("underline")
    await expect(button).toHaveCSS("border-radius", "0px")

    await page.getByRole("button", { name: "Reset all changes" }).click()
    await expect(items.filter({ hasText: "changed" })).toHaveCount(0)
    await expect(classes).toHaveValue(before)
    await expect(button).toHaveCSS("border-radius", "10px")

    await undo.click()
    await expect(classes).toHaveValue("underline")
    await select("Radius and spacing")
    await expect(radius).toHaveValue("0")
  })
})

test("a drag does not render the whole editor again", async ({ page }) => {
  const renderedSince = await watchRenders(page)
  await openRadius(page)
  const { radius, radiusSlider } = controlsOf(page)
  expect(await renderedSince()).toEqual(
    expect.arrayContaining(["TopBar", "DesignNav", "Inspector", "PixelControl"])
  )

  // The first edit also shows the dot and makes the buttons available.
  await radiusSlider.press("ArrowRight")
  await expect(radius).toHaveValue("11")
  await renderedSince()
  await radiusSlider.press("ArrowRight")
  await expect(radius).toHaveValue("12")

  const rendered = await renderedSince()
  expect(rendered).toEqual(
    expect.arrayContaining(["LivePreview", "PixelControl"])
  )
  for (const name of [
    "Editor",
    "TopBar",
    "UndoButtons",
    "DesignNav",
    "ThemeItem",
    "ComponentItem",
    "Inspector",
    "SelectedSection",
    "PreviewPanel",
    "ProblemNotice",
  ]) {
    expect(rendered).not.toContain(name)
  }
})
