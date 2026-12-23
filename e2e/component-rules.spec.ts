import { expect, test } from "@playwright/test"
import type { Locator } from "@playwright/test"
import { chooseColor } from "./support/controls"
import { openEditor, openOtherClasses } from "./support/editor"

const RED = "oklch(0.577 0.245 27.325)"
const RED_IN_DARK = "oklch(0.704 0.191 22.216)"

// Every rule changes the preview with a control in every-rule.spec.ts. These need
// more than that.

test("a tab changes after a click on it", async ({ page }) => {
  const { sample } = await openEditor(page)
  const tab = (name: string) =>
    sample("tabs/default/horizontal").getByRole("tab", { name })

  await tab("Default").click()
  await chooseColor(page, "Background", "delet")

  await expect(tab("Default")).toHaveCSS("background-color", RED)
  await expect(tab("Selected")).not.toHaveCSS("background-color", RED)
})

test("a class for a disabled checkbox changes only that", async ({ page }) => {
  const { preview, selectPart } = await openEditor(page)
  // Base UI puts a hidden field next to each checkbox.
  const checkbox = (name: string) =>
    preview.locator(`[data-sample="checkbox/${name}"]`).getByRole("checkbox")
  const disabled = checkbox("unchecked/disabled")
  await selectPart("Checkbox", "Base")
  await expect(disabled).toHaveCSS("opacity", "1")

  const classes = await openOtherClasses(page)
  await classes.press("ControlOrMeta+End")
  await classes.pressSequentially(" data-disabled:opacity-40")

  await expect(disabled).toHaveCSS("opacity", "0.4")
  await expect(checkbox("unchecked/default")).toHaveCSS("opacity", "1")
})

test.describe("the background of the tab bar", () => {
  for (const variant of ["default", "line"]) {
    test(`changes with the ${variant} variant`, async ({ page }) => {
      const { sample, selectPart, setColorScheme } = await openEditor(page)
      const bars = ["horizontal", "vertical"].map((direction) =>
        sample(`tabs/${variant}/${direction}`).getByRole("tablist")
      )
      await selectPart("Tabs", `List variant ${variant}`)

      await chooseColor(page, "Background", "delet")

      for (const bar of bars) await expectBackground(bar, RED)
      await setColorScheme("dark")
      for (const bar of bars) await expectBackground(bar, RED_IN_DARK)
    })
  }

  test("changes after a click on a tab and one on the bar", async ({
    page,
  }) => {
    const { sample } = await openEditor(page)
    const bar = sample("tabs/default/horizontal").getByRole("tablist")

    await bar.getByRole("tab", { name: "Default" }).click()
    // At its left edge, where no tab is.
    await bar.click({ position: { x: 1, y: 16 } })
    await chooseColor(page, "Background", "delet")

    await expectBackground(bar, RED)
  })

  test("comes from the list where a variant has none", async ({ page }) => {
    const { sample, selectPart, setColorScheme } = await openEditor(page)
    const bar = sample("tabs/default/horizontal").getByRole("tablist")
    const line = sample("tabs/line/horizontal").getByRole("tablist")
    const before = await line.evaluate(backgroundOf)
    await selectPart("Tabs", "List variant default")
    await page.getByRole("button", { name: "Remove Background" }).click()

    await selectPart("Tabs", "List")
    await chooseColor(page, "Background", "delet")

    await expectBackground(bar, RED)
    await expectBackground(line, before)
    await setColorScheme("dark")
    await expectBackground(bar, RED_IN_DARK)
  })
})

async function expectBackground(bar: Locator, color: string) {
  await expect(bar).toHaveCSS("background-color", color)
}

function backgroundOf(node: Element): string {
  return getComputedStyle(node).backgroundColor
}
