import { expect, test } from "@playwright/test"
import type { FrameLocator, Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { waitForAnimations } from "./support/animations"
import {
  navItem,
  openEditor,
  openEditorAt,
  openOtherClasses,
} from "./support/editor"

test("Select and Dialog stay open, whatever someone does", async ({ page }) => {
  const { preview, sample, select } = await openEditorAt(page, "Select")
  const lists = preview.getByRole("listbox")
  await expect(lists).toHaveCount(3)
  const list = sample("select/list")

  await list.getByRole("option", { name: "Item" }).click()
  await page.keyboard.press("Enter")
  await page.keyboard.press("Escape")
  await sample("select/default-value/default").click()
  await sample("select/default-value/open").click()
  await preview.getByRole("heading", { name: "Select" }).click()
  await page.keyboard.press("Escape")
  await navItem(page, "Select").click()
  await page.keyboard.press("Escape")

  await expect(lists).toHaveCount(3)
  await expect(list.getByRole("option", { selected: true })).toHaveText(
    "Selected"
  )
  await expect(sample("select/default-value/default")).toHaveAttribute(
    "aria-expanded",
    "false"
  )
  await expect(sample("select/default-value/open")).toHaveAttribute(
    "aria-expanded",
    "true"
  )

  await select("Dialog")
  const dialogs = preview.getByRole("dialog")
  await expect(dialogs).toHaveCount(3)
  await dialogs.first().getByRole("button", { name: "Close" }).click()
  await page.keyboard.press("Escape")
  // The overlay.
  await sample("dialog/open").click({ position: { x: 10, y: 10 } })
  await page.keyboard.press("Escape")
  await navItem(page, "Dialog").click()
  await page.keyboard.press("Escape")
  await expect(dialogs).toHaveCount(3)

  // This one is a Button, so it leads to the samples of Button.
  await dialogs.first().getByRole("button", { name: "Cancel" }).click()
  await expect(sample("button/default/default")).toBeVisible()
  await select("Dialog")
  await expect(dialogs).toHaveCount(3)
})

for (const component of ["Select", "Dialog"]) {
  test(`${component} takes nothing from the editor when it opens`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 500 })
    const { preview, sample, select } = await openEditor(page)
    const heading = preview.getByRole("heading", { name: component })
    await expect(heading).toBeAttached()
    await select("Button")
    await expect(heading).toHaveCount(0)

    await select(component)
    await expect(heading).toBeVisible()
    await popupsToSettle(preview)

    // The focus is on the item that was just clicked, so not in the iframe.
    await expect(navItem(page, component)).toBeFocused()
    expect(await focusIn(preview)).toBe("BODY")
    expect(await scrollTop(preview)).toBe(0)
    // Where the mouse is does not move the focus either.
    if (component === "Select") {
      await sample("select/list").getByText("Item", { exact: true }).hover()
      await sample("select/list").getByText("Selected").hover()
    }
    expect(await focusIn(preview)).toBe("BODY")

    await heading.hover()
    await page.mouse.wheel(0, 100)
    await expect.poll(() => scrollTop(preview)).toBe(100)
  })
}

// Each style has popups of another size.
for (const { id, label } of currentCatalog.styles) {
  const unedited = createDesign(currentCatalog, id, "Test")

  test.describe(`in ${label}`, () => {
    test("open samples leave the rest of the page alone", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 4000 })
      const { preview, sample, select } = await openEditor(page, unedited)
      await expect(preview.getByRole("dialog")).toHaveCount(3)
      await expect(preview.getByRole("listbox")).toHaveCount(3)

      // By role, so that this only finds what screen readers find too.
      for (const { label: name } of currentCatalog.components) {
        await expect(preview.getByRole("heading", { name })).toBeVisible()
      }
      await expect(
        sample("button/default/default").and(preview.getByRole("button"))
      ).toBeVisible()
      await expect(
        preview.getByRole("option", { name: "Selected", selected: true })
      ).toBeVisible()

      // Playwright only clicks an element that nothing covers.
      await sample("card/sm").getByText("Title").click()
      await expectSelected(page, "Card")
      await select("Colours")
      await sample("select/sm-value/open").click()
      await expectSelected(page, "Select")
    })

    test("popups are in their own place on the page", async ({ page }) => {
      await page.setViewportSize({ width: 1600, height: 4000 })
      const { preview } = await openEditor(page, unedited)
      for (const width of [1600, 1280, 375]) {
        await page.setViewportSize({ width, height: 4000 })
        await popupsToSettle(preview)

        const outside = await preview
          .locator("[data-sample]")
          .evaluateAll((samples) =>
            samples.flatMap((sample) => {
              const place = sample.getBoundingClientRect()
              return [...sample.querySelectorAll("[data-open][data-slot]")]
                .filter((popup) => {
                  const { left, right, top, bottom } =
                    popup.getBoundingClientRect()
                  return (
                    left < place.left ||
                    right > place.right ||
                    top < place.top ||
                    bottom > place.bottom
                  )
                })
                .map(() => `${sample.dataset.sample} at ${innerWidth}`)
            })
          )
        expect(outside).toEqual([])
      }
    })

    test("the overlay is behind the dialog, and over the page behind", async ({
      page,
    }) => {
      const { sample } = await openEditorAt(page, "Dialog", unedited)
      const box = sample("dialog/open")
      const at = (x: number, y: number) =>
        box.evaluate(
          (node, [left, top]) => {
            const { x: boxLeft, y: boxTop } = node.getBoundingClientRect()
            const found = document.elementFromPoint(
              boxLeft + left,
              boxTop + top
            )
            return found?.closest<HTMLElement>("[data-slot]")?.dataset.slot
          },
          [x, y] as const
        )
      const size = await box.boundingBox()

      expect(await at(20, 20)).toBe("dialog-overlay")
      expect(await at((size?.width ?? 0) / 2, (size?.height ?? 0) / 2)).toBe(
        "dialog-content"
      )
    })
  })
}

for (const { component, part, name, slot } of [
  {
    component: "Select",
    part: "Content",
    name: "select/list",
    slot: "select-content",
  },
  {
    component: "Dialog",
    part: "Content",
    name: "dialog/open",
    slot: "dialog-content",
  },
  {
    component: "Dialog",
    part: "Overlay",
    name: "dialog/open",
    slot: "dialog-overlay",
  },
]) {
  test(`an edit of ${component} ${part} shows at once, and opens nothing again`, async ({
    page,
  }) => {
    const { preview, sample, selectPart } = await openEditor(page)
    await selectPart(component, part)
    const popup = sample(name).locator(`[data-slot=${slot}]`)
    await expect(popup).toBeVisible()
    await popupsToSettle(preview)
    const openings = await countAnimations(preview)
    const classes = await openOtherClasses(page)
    const before = await classes.inputValue()
    // It does open with an animation.
    expect(before).toContain("data-open:animate-in")

    await classes.fill(`${before} bg-[rgb(255,0,0)]`)
    await expect(popup).toHaveCSS("background-color", "rgb(255, 0, 0)")
    await classes.fill(`${before} bg-[rgb(0,255,0)]`)
    await expect(popup).toHaveCSS("background-color", "rgb(0, 255, 0)")

    await popupsToSettle(preview)
    expect(await openings()).toBe(0)
    await expect(popup).toHaveCSS("opacity", "1")
  })
}

test("the Tab key goes through the samples in order", async ({ page }) => {
  const { preview, sample, select } = await openEditorAt(page, "Dialog")
  const trail: Array<string> = []

  await sample("dialog/open").getByRole("link").focus()
  for (let press = 0; press < 5; press += 1) {
    await page.keyboard.press("Tab")
    trail.push(await focusedSample(preview))
  }
  expect(trail).toEqual([
    "Cancel in dialog/open",
    "Save in dialog/open",
    "Close in dialog/open",
    "Close in dialog/close/hover",
    "Close in dialog/close/focus",
  ])
  for (const expected of [...trail].reverse().slice(1)) {
    await page.keyboard.press("Shift+Tab")
    expect(await focusedSample(preview)).toBe(expected)
  }

  // A real list closes on Tab, and keeps the focus on Shift+Tab.
  await select("Select")
  await sample("select/list").getByRole("option", { name: "Item" }).click()
  await page.keyboard.press("Shift+Tab")
  expect(await focusedSample(preview)).toBe("Value in select/sm-value/open")
})

test("the keyboard goes through tabs and checkboxes, and changes none", async ({
  page,
}) => {
  const { preview, sample, select } = await openEditorAt(page, "Tabs")
  const bar = sample("tabs/default/horizontal")

  await bar.getByRole("tab", { name: "Selected" }).focus()
  // After the last one comes the first.
  for (const name of ["Icon first", "Icon last", "Default", "Hover"]) {
    await page.keyboard.press("ArrowRight")
    await expect(bar.getByRole("tab", { name })).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(bar.getByRole("tab", { selected: true })).toHaveText(
      "Selected"
    )
  }
  await page.keyboard.press("Tab")
  await expect(bar.getByRole("tabpanel")).toBeFocused()

  await select("Checkbox")
  const checkboxes = preview.getByRole("checkbox")
  await checkboxes.first().focus()
  for (let index = 0; index < 3; index += 1) {
    await expect(checkboxes.nth(index)).toBeFocused()
    await page.keyboard.press("Space")
    await expect(checkboxes.nth(index)).not.toBeChecked()
    await page.keyboard.press("Tab")
  }
})

async function expectSelected(page: Page, component: string): Promise<void> {
  await expect(navItem(page, component)).toHaveAttribute("aria-current", "true")
}

/** The opening animations, and what Base UI does a few frames after opening. */
async function popupsToSettle(preview: FrameLocator): Promise<void> {
  const html = preview.locator("html")
  await html.evaluate(async () => {
    for (let frame = 0; frame < 3; frame += 1) {
      await new Promise(requestAnimationFrame)
    }
  })
  await waitForAnimations(html)
}

/** Counts the animations that start from now on. */
async function countAnimations(
  preview: FrameLocator
): Promise<() => Promise<number>> {
  const html = preview.locator("html")
  await html.evaluate((node) => {
    node.dataset.animations = "0"
    node.addEventListener("animationstart", () => {
      node.dataset.animations = String(Number(node.dataset.animations) + 1)
    })
  })
  return () => html.evaluate((node) => Number(node.dataset.animations))
}

function scrollTop(preview: FrameLocator): Promise<number> {
  return preview.locator("html").evaluate((html) => html.scrollTop)
}

function focusIn(preview: FrameLocator): Promise<string | undefined> {
  return preview
    .locator("html")
    .evaluate(({ ownerDocument: page }) => page.activeElement?.tagName)
}

function focusedSample(preview: FrameLocator): Promise<string> {
  return preview.locator(":focus").evaluate((node) => {
    const sample = node.closest<HTMLElement>("[data-sample]")?.dataset.sample
    // Base UI has an arrow for browsers without CSS in the trigger of a select.
    return `${node.textContent.replace("▼", "")} in ${sample}`
  })
}
