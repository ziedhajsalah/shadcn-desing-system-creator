import { expect, test } from "@playwright/test"
import type { FrameLocator, Locator } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { openEditor, openEditorAt } from "./support/editor"

const COMPONENTS = ["Button", "Input", "Card", "Badge", "Select", "Dialog"]

test("shows the selected component, or all of them", async ({ page }) => {
  const { preview, select } = await openEditor(page)
  // Not the title in a dialog.
  const titles = preview.locator("section > h2")
  await expect(titles).toHaveText(COMPONENTS)

  for (const component of COMPONENTS) {
    await select(component)
    await expect(titles).toHaveText([component])
  }
  await select("Radius and spacing")
  await expect(titles).toHaveText(COMPONENTS)
})

test("says so when it does not show a component yet", async ({ page }) => {
  const { select } = await openEditor(page)
  const notice = page.getByText("The Component preview does not show")

  await select("Tabs")
  await expect(notice).toContainText("Tabs yet")
  for (const component of COMPONENTS) {
    await select(component)
    await expect(notice).toHaveCount(0)
  }
})

test("starts at the top when it shows something else", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 500 })
  const { preview, sample, select } = await openEditorAt(page, "Button")
  await sample("button/link/default/open").scrollIntoViewIfNeeded()
  expect(await scrollTop(preview)).toBeGreaterThan(0)

  await select("Colours")

  await expect(preview.getByRole("heading", { name: "Badge" })).toBeAttached()
  await expect.poll(() => scrollTop(preview)).toBe(0)
})

for (const scheme of ["light", "dark"] as const) {
  test(`shows hover and focus as they really look in ${scheme}`, async ({
    page,
  }) => {
    test.slow()
    const { preview, setColorScheme } = await openEditor(page)
    await setColorScheme(scheme)
    // Chromium only shows the focus after a key.
    await preview.locator("body").press("Tab")

    for (const state of ["hover", "focus"] as const) {
      const shown = preview.locator(`[data-shown-state="${state}"]`)
      expect(await shown.count()).toBeGreaterThan(15)
      for (const element of await stayingLocators(shown)) {
        const forced = await stylesOf(element)
        await element.evaluate((node) =>
          node.removeAttribute("data-shown-state")
        )
        if (state === "hover") await element.hover()
        else await element.focus()
        const real = await stylesOf(element)

        expect(forced, String(element)).toEqual(real)
      }
    }
  })
}

test("shows each state of a button without the mouse", async ({ page }) => {
  const { sample } = await openEditorAt(page, "Button")
  const looks = await Promise.all(
    ["default", "hover", "focus", "disabled", "invalid", "open"].map((state) =>
      stylesOf(sample(`button/outline/default/${state}`))
    )
  )

  // In the starting style only, open and hover look the same.
  expect(new Set(looks.map((look) => JSON.stringify(look))).size).toBe(5)
  await expect(sample("button/outline/default/disabled")).toBeDisabled()
})

test("a sample at rest still reacts to the mouse and the keyboard", async ({
  page,
}) => {
  const design = {
    ...createDesign(currentCatalog, "nova", "Test"),
    rules: { "cn-button-size-lg": "h-9 hover:h-12 focus-visible:h-14" },
  } as const
  const { sample } = await openEditor(page, design)
  const button = sample("button/ghost/lg")
  await expect(button).toHaveCSS("height", "36px")

  await button.hover()
  await expect(button).toHaveCSS("height", "48px")
  await page.mouse.move(0, 0)
  await expect(button).toHaveCSS("height", "36px")
  await button.press("Shift")
  await expect(button).toHaveCSS("height", "56px")
})

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, isMobile: true })

  test("hover shows in its samples only", async ({ page }) => {
    const { sample } = await openEditorAt(page, "Button")
    const atRest = sample("button/outline/default")
    const backgroundOf = async (button: Locator) =>
      (await stylesOf(button))["background-color"]
    const before = await backgroundOf(atRest)

    expect(await backgroundOf(sample("button/outline/default/hover"))).not.toBe(
      before
    )
    await atRest.tap()
    expect(await backgroundOf(atRest)).toBe(before)
  })
})

test("shows a shadow whole at the edge of a table", async ({ page }) => {
  const { preview } = await openEditorAt(page, "Input")

  const clips = await preview.locator("table").evaluate((table) => {
    const found: Array<string> = []
    for (let node = table.parentElement; node; node = node.parentElement) {
      if (getComputedStyle(node).overflow !== "visible")
        found.push(node.tagName)
    }
    return found
  })
  expect(clips).toEqual([])
})

/** One for each element, which still finds it after an attribute is gone. */
async function stayingLocators(
  elements: Locator
): Promise<ReadonlyArray<Locator>> {
  const names = await elements.evaluateAll((found) =>
    found.map((node, index) => {
      node.id = `${node.closest<HTMLElement>("[data-sample]")?.dataset.sample} ${index}`
      return node.id
    })
  )
  return names.map((name) =>
    elements.page().frameLocator("iframe").locator(`[id="${name}"]`)
  )
}

/** Every computed style of an element, after its transitions. */
function stylesOf(element: Locator): Promise<Record<string, string>> {
  return element.evaluate((node) => {
    for (const animation of node.getAnimations()) animation.finish()
    const styles = getComputedStyle(node)
    return Object.fromEntries(
      [...styles].map((name) => [name, styles.getPropertyValue(name)])
    )
  })
}

function scrollTop(preview: FrameLocator): Promise<number> {
  return preview.locator("html").evaluate((html) => html.scrollTop)
}
