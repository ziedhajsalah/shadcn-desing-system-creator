import { expect, test } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import {
  navItem,
  openEditor,
  openEditorAt,
  openOtherClasses,
} from "./support/editor"

// Each style has other sizes and corners, so another element can be under the mouse.
for (const { id, label } of currentCatalog.styles) {
  const unedited = createDesign(currentCatalog, id, "Test")

  test.describe(`in the Component view of ${label}`, () => {
    test("a click selects the part of what is clicked", async ({ page }) => {
      const { preview, sample, select } = await openEditor(page, unedited)

      await sample("button/outline/lg").click()
      await expectSelected(page, "Button", "Variant outline")
      await sample("button/ghost/default/hover").click()
      await expectSelected(page, "Button", "Variant ghost")

      await select("Colours")
      await sample("badge/secondary/default").click()
      await expectSelected(page, "Badge", "Variant secondary")
      await select("Input")
      await sample("input/text/default").click()
      await expectSelected(page, "Input", "Base")
      await select("Card")
      for (const part of ["Title", "Description", "Content", "Footer"]) {
        await preview.getByText(part, { exact: true }).first().click()
        await expectSelected(page, "Card", part)
      }
    })

    test("popups that are held open can be clicked", async ({ page }) => {
      const { sample, select } = await openEditorAt(page, "Select", unedited)
      const list = sample("select/list")
      await sample("select/default-value/default").click()
      await expectSelected(page, "Select", "Value")
      await list.getByText("Label").click()
      await expectSelected(page, "Select", "Label")
      await list.getByText("Item", { exact: true }).click()
      await expectSelected(page, "Select", "Item text")
      // At its left edge, beside its text. Nothing there reacts to the mouse.
      for (const [name, state] of [
        ["Disabled", "Disabled"],
        ["Selected", "Selected"],
        ["Focus", "Focus"],
        ["Item", "Default"],
      ] as const) {
        const item = list.getByRole("option", { name, exact: true })
        await clickAt(page, item, { x: 2 })
        await expectSelected(page, "Select", "Item", state)
      }
      const scrolling = sample("select/scroll-buttons/hover")
      await clickAt(page, scrolling, { x: 9, y: 9 })
      await expectSelected(page, "Select", "Scroll up button", "Hover")

      await select("Dialog")
      const dialog = sample("dialog/open")
      for (const part of ["Title", "Description", "Content"]) {
        await dialog.getByText(part).click()
        await expectSelected(page, "Dialog", part)
      }
      await clickAt(page, dialog, { x: 10, y: 10 })
      await expectSelected(page, "Dialog", "Overlay")
      // These two are buttons. Only the first is a part of Dialog, also for someone
      // who has not selected Dialog yet.
      await select("Colours")
      for (const [name, state] of [
        ["dialog/close/hover", "Hover"],
        ["dialog/open", "Default"],
      ] as const) {
        await sample(name).getByRole("button", { name: "Close" }).click()
        await expectSelected(page, "Dialog", "Close", state)
      }
      await dialog.getByRole("button", { name: "Cancel" }).click()
      await expectSelected(page, "Button", "Variant outline")
    })

    test("a disabled sample can be clicked too", async ({ page }) => {
      const { sample, select } = await openEditor(page, unedited)

      await clickAt(page, sample("button/secondary/default/disabled"))
      await expectSelected(page, "Button", "Variant secondary")
      await select("Colours")
      await clickAt(page, sample("input/text/disabled"))
      await expectSelected(page, "Input", "Base")
    })

    test("a tab gives its state, and stays as it is", async ({ page }) => {
      const { sample } = await openEditor(page, unedited)
      const bar = sample("tabs/line/horizontal")

      for (const [name, state] of [
        ["Default", "Default"],
        ["Hover", "Hover"],
        ["Selected", "Selected"],
        ["Icon first", "Default"],
        ["Disabled", "Disabled"],
      ] as const) {
        await clickAt(page, bar.getByRole("tab", { name }))
        await expectSelected(page, "Tabs", "Trigger", state)
        await expect(bar.getByRole("tab", { selected: true })).toHaveText(
          "Selected"
        )
      }
      await bar.getByRole("tabpanel").click()
      await expectSelected(page, "Tabs", "Content")
    })

    test("a checkbox gives its state, and stays as it is", async ({ page }) => {
      const { preview } = await openEditor(page, unedited)
      const cell = (name: string) =>
        preview.locator(`[data-sample="checkbox/${name}"]`)
      const checked = cell("checked/default").getByRole("checkbox")
      const unchecked = cell("unchecked/default").getByRole("checkbox")

      await checked.click()
      await expectSelected(page, "Checkbox", "Base", "Selected")
      await unchecked.click()
      await expectSelected(page, "Checkbox", "Base", "Default")
      await cell("with-label/default").getByText("Label").click()

      await expect(checked).toBeChecked()
      await expect(unchecked).not.toBeChecked()
      await expect(
        cell("with-label/default").getByRole("checkbox")
      ).not.toBeChecked()
    })
  })
}

test.describe("in the Component view", () => {
  test("someone who works on sizes gets the size", async ({ page }) => {
    const { sample, selectPart } = await openEditor(page)
    await selectPart("Button", "Size lg")

    await sample("button/outline/lg").click()
    await expectSelected(page, "Button", "Size lg")
    await sample("button/link/icon-xs").click()
    await expectSelected(page, "Button", "Size icon xs")
  })

  test("a click beside the samples changes nothing", async ({ page }) => {
    const { preview, sample } = await openEditorAt(page, "Shadows")
    const button = sample("button/default/default")
    // All around the button, where its cell is.
    await clickAt(page, button, { x: -5, y: 5 })
    await preview.getByRole("heading", { name: "Button" }).click()
    await preview.getByRole("rowheader", { name: "outline" }).first().click()

    await button.click({ button: "right" })
    await page.keyboard.press("Escape")
    await clicksToArrive(page)

    await expect(navItem(page, "Shadows")).toHaveAttribute(
      "aria-current",
      "true"
    )
    await expect(status(page)).toBeEmpty()
  })

  test("what was clicked stays under the pointer", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 500 })
    const { preview, sample } = await openEditor(page)
    const button = sample("button/ghost/lg")
    await preview.locator("html").evaluate((html) => html.scrollTo(0, 150))
    const before = await button.boundingBox()

    await button.click()
    await expectSelected(page, "Button", "Variant ghost")

    expect(await button.boundingBox()).toEqual(before)
  })
})

test.describe("on the example pages", () => {
  test("elements still work, and are selected", async ({ page }) => {
    const { preview } = await openPage(page, "Settings form")

    const name = preview.getByLabel("Shop name")
    await name.click()
    await expectSelected(page, "Input", "Base")
    await page.keyboard.press("ControlOrMeta+a")
    await page.keyboard.type("Another name")
    await expect(name).toHaveValue("Another name")

    const review = preview.getByRole("checkbox", { name: "Request for" })
    await review.click()
    await expect(review).toBeChecked()
    await expectSelected(page, "Checkbox", "Base")

    await preview.getByRole("tab", { name: "Team" }).click()
    await expect(preview.getByText("Amara Okoye")).toBeVisible()
    await expectSelected(page, "Tabs", "Trigger")
  })

  test("popups can be clicked", async ({ page }) => {
    const { preview } = await openPage(page, "Settings form")

    await preview.getByRole("button", { name: "Close shop" }).click()
    await expectSelected(page, "Button", "Variant destructive")
    const dialog = preview.getByRole("dialog")
    await dialog.getByRole("heading").click()
    await expectSelected(page, "Dialog", "Title")
    await expect(dialog).toBeVisible()
    await dialog.getByRole("button", { name: "Keep it open" }).click()
    await expect(dialog).toHaveCount(0)
    await expectSelected(page, "Button", "Variant outline")

    const zone = preview.getByRole("combobox", { name: "Time zone" })
    await zone.click()
    await expectSelected(page, "Select", "Value")
    const option = preview.getByRole("option").last()
    const label = await option.innerText()
    await option.click()
    await expect(zone).toContainText(label)
    // The item, or the text in it.
    await expect(partSelect(page)).toHaveText(/^Item/)
  })

  // The list opens under the pointer while the button is still down.
  test("a slow click on a select selects the select", async ({ page }) => {
    const { preview } = await openPage(page, "Settings form")
    const zone = preview.getByRole("combobox", { name: "Time zone" })
    await zone.scrollIntoViewIfNeeded()
    const box = await zone.boundingBox()

    await page.mouse.move((box?.x ?? 0) + 20, (box?.y ?? 0) + 10)
    await page.mouse.down()
    await expect(preview.getByRole("option").first()).toBeVisible()
    await page.mouse.up()

    await expectSelected(page, "Select", "Value")
  })

  test("disabled elements can be clicked too", async ({ page }) => {
    const { preview } = await openPage(page, "Settings form")

    await clickAt(page, preview.getByRole("tab", { name: "Billing" }))
    await expectSelected(page, "Tabs", "Trigger")
    await expect(preview.getByRole("tab", { name: "General" })).toHaveAttribute(
      "aria-selected",
      "true"
    )

    await preview.getByRole("tab", { name: "Team" }).click()
    await clickAt(
      page,
      preview.getByRole("button", { name: "Remove Amara Okoye" })
    )
    await expectSelected(page, "Button", "Variant ghost")
  })

  test("the space around the cards changes nothing", async ({ page }) => {
    const { preview } = await openPage(page, "Dashboard", "Fonts")

    await preview.getByRole("heading", { level: 1 }).click()
    const card = preview.locator("[data-slot=card]").last()
    await clickAt(page, card, { x: -8, y: 8 })
    await clicksToArrive(page)

    await expect(navItem(page, "Fonts")).toHaveAttribute("aria-current", "true")
  })
})

test.describe("with the keyboard", () => {
  test("Enter and Space select what has the focus, and use it", async ({
    page,
  }) => {
    const { preview } = await openPage(page, "Settings form")

    await preview.getByRole("button", { name: "Close shop" }).press("Enter")
    await expect(preview.getByRole("dialog")).toBeVisible()
    await expectSelected(page, "Button", "Variant destructive")
    await page.keyboard.press("Escape")
    const review = preview.getByRole("checkbox", { name: "Request for" })
    await review.press("Space")
    await expect(review).toBeChecked()
    await expectSelected(page, "Checkbox", "Base")
  })

  // The browser then clicks the form's button by itself.
  test("Enter in a text field selects nothing", async ({ page }) => {
    const { preview } = await openPage(page, "Sign-in page", "Fonts")

    await preview.getByLabel("Email").press("Enter")
    await clicksToArrive(page)

    await expect(navItem(page, "Fonts")).toHaveAttribute("aria-current", "true")
  })

  test("the focus stays in the preview", async ({ page }) => {
    const { sample } = await openEditor(page)
    const button = sample("button/outline/lg")

    await button.press("Enter")
    await expectSelected(page, "Button", "Variant outline")

    await expect(button).toBeFocused()
    await expect(page.locator("iframe")).toBeFocused()
  })
})

test("screen readers hear what a click has selected", async ({ page }) => {
  const { sample, select } = await openEditor(page)
  await expect(status(page)).toBeEmpty()

  await sample("button/outline/lg").click()
  await expect(status(page)).toHaveText("Selected: Button, Variant outline")

  // Not what they select themselves in the panel.
  await select("Button")
  await expect(status(page)).toBeEmpty()
})

test("shows for a moment where the selected part is", async ({ page }) => {
  const { preview, sample, selectPart } = await openEditorAt(page, "Button")
  const layer = preview.locator("body > [aria-hidden=true]:has(> div)")
  await expect(layer).toHaveCount(0)
  const button = sample("button/outline/lg")
  await page.mouse.move(0, 0)
  const before = await button.evaluate(lookOf)

  await selectPart("Button", "Size lg")
  // In each of the six variants, and with an icon on each side.
  await expect(layer.locator("div")).toHaveCount(8)
  expect(
    await layer.evaluate((node) => getComputedStyle(node).pointerEvents)
  ).toBe("none")
  expect(await button.evaluate(lookOf)).toEqual(before)
  await expect(layer).toHaveCount(0)
})

test("in a narrow window, a button leads to the part", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  const { sample } = await openEditor(page)
  const button = sample("button/outline/default")
  await button.scrollIntoViewIfNeeded()
  const goTo = page.getByRole("button", { name: "Go to Variant outline" })
  const before = await button.boundingBox()

  await button.click()
  await expect(goTo).toBeVisible()
  // The preview does not move away from under the finger. The controls above it
  // can be longer or shorter now, and the browser scrolls along.
  await expect
    .poll(async () => Math.round((await button.boundingBox())?.y ?? 0))
    .toBe(Math.round(before?.y ?? -1))

  await goTo.click()
  await expect(page.locator("#inspector")).toBeFocused()
  await expect(page.locator("#inspector")).toBeInViewport()
  await expect(goTo).toHaveCount(0)
  await expectSelected(page, "Button", "Variant outline")
})

test("a rule edit still shows at once after a click", async ({ page }) => {
  const design = createDesign(currentCatalog, "nova", "Test")
  const { sample } = await openEditor(page, design)
  const button = sample("button/outline/default/hover")

  await button.click()
  await (
    await openOtherClasses(page)
  ).fill("border-border hover:bg-[rgb(255,0,0)]")
  await expect(button).toHaveCSS("background-color", "rgb(255, 0, 0)")
  await page.mouse.move(0, 0)
  await expect(button).toHaveCSS("background-color", "rgb(255, 0, 0)")
  await expect(sample("button/outline/default/default")).not.toHaveCSS(
    "background-color",
    "rgb(255, 0, 0)"
  )
})

async function openPage(page: Page, view: string, item = "Colours") {
  const editor = await openEditorAt(page, item)
  await page
    .getByRole("group", { name: "Preview" })
    .getByRole("button", { name: view })
    .click()
  await expect(editor.sample("button/default/default")).toHaveCount(0)
  return editor
}

async function expectSelected(
  page: Page,
  component: string,
  part: string,
  state?: string
) {
  await expect(navItem(page, component)).toHaveAttribute("aria-current", "true")
  await expect(partSelect(page)).toHaveText(part)
  if (state !== undefined) await expect(stateSelect(page)).toHaveText(state)
}

/**
 * Waits until the editor has had time for every click so far. For tests in which
 * nothing may change.
 */
async function clicksToArrive(page: Page) {
  const arrived = page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        window.addEventListener("message", ({ data }) => {
          if (data === "last") requestAnimationFrame(() => resolve())
        })
      })
  )
  // Messages from one page arrive in their order.
  await page
    .frameLocator("iframe")
    .locator("html")
    .evaluate(() => window.parent.postMessage("last", "*"))
  await arrived
}

/** The name of the part that the panel shows. */
function partSelect(page: Page): Locator {
  return valueOf(page.getByRole("combobox", { name: "Part" }))
}

/** The name of the state that the panel shows. */
function stateSelect(page: Page): Locator {
  return valueOf(page.getByRole("combobox", { name: "State" }))
}

/** Without the arrow, which is text too. */
function valueOf(select: Locator): Locator {
  return select.locator("[data-slot=select-value]")
}

/** Clicks like a mouse, also where the browser gives the click to what is behind. */
async function clickAt(
  page: Page,
  element: Locator,
  offset?: { x?: number; y?: number }
) {
  await element.scrollIntoViewIfNeeded()
  const box = await element.boundingBox()
  if (!box) throw new Error("There is nothing to click.")
  const { x = box.width / 2, y = box.height / 2 } = offset ?? {}
  await page.mouse.click(box.x + x, box.y + y)
}

function status(page: Page): Locator {
  return page.getByRole("main").getByRole("status")
}

function lookOf(node: Element): Array<string> {
  const { x, y, width, height } = node.getBoundingClientRect()
  const { outline, boxShadow, border } = getComputedStyle(node)
  return [outline, boxShadow, border, String([x, y, width, height])]
}
