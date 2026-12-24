import { expect, test } from "@playwright/test"
import type { FrameLocator } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { COLOR_GROUPS } from "@/editor/theme/colors/color-groups"
import {
  channel,
  colorControls,
  grabChannel,
  openAllColors,
} from "./support/colors"
import {
  countCompiles,
  navItem,
  openEditor,
  openOtherClasses,
} from "./support/editor"
import { watchRenders } from "./support/rendered-components"

const unedited = createDesign(currentCatalog, "nova", "Test")
const nova = currentCatalog.styles.find(({ id }) => id === "nova")
const allColors = COLOR_GROUPS.flatMap(({ colors }) => colors)

function variablesOf(preview: FrameLocator) {
  return preview.locator("html").evaluate((html, ids) => {
    const style = getComputedStyle(html)
    return Object.fromEntries(
      ids.map((id) => [id, style.getPropertyValue(`--${id}`)])
    )
  }, COLOR_TOKEN_IDS)
}

for (const [scheme, other] of [
  ["light", "dark"],
  ["dark", "light"],
] as const) {
  test(`every colour can be edited and reset in ${scheme}`, async ({
    page,
  }) => {
    // It does 62 edits in a real browser.
    test.slow()
    const { preview, setColorScheme } = await openEditor(page)
    await setColorScheme(scheme)
    await openAllColors(page)
    const start = nova?.tokens[scheme]
    const fieldValues = () =>
      page
        .getByRole("region", { name: "Colours" })
        .evaluate(
          (panel, ids) =>
            Object.fromEntries(
              ids.map((id) => [
                id,
                panel.querySelector<HTMLInputElement>(`#color-${id}`)?.value,
              ])
            ),
          COLOR_TOKEN_IDS
        )
    expect(await fieldValues()).toEqual(start)

    for (const [index, { label }] of allColors.entries()) {
      const { text } = colorControls(page, label)
      // Another colour for each.
      await text.fill(`#${(index * 7 + 16).toString(16)}40a0`)
      await text.press("Enter")
    }
    const edited = await fieldValues()
    expect(new Set(Object.values(edited)).size).toBe(31)
    await expect.poll(() => variablesOf(preview)).toEqual(edited)
    await setColorScheme(other)
    await expect.poll(() => variablesOf(preview)).toEqual(nova?.tokens[other])

    await setColorScheme(scheme)
    for (const { label } of allColors) {
      await colorControls(page, label).reset.click()
    }
    expect(await fieldValues()).toEqual(start)
    await expect.poll(() => variablesOf(preview)).toEqual(start)
    await expect(navItem(page, "Colours")).not.toContainText("changed")
  })
}

test("the preview follows a drag, without a compile", async ({ page }) => {
  const compiles = await countCompiles(page)
  const { sample, selectPart } = await openEditor(page)
  const button = sample("button/default/default")
  const { swatch, text } = colorControls(page, "Main colour")
  const compilesBefore = await compiles()

  await swatch.click()
  const dragTo = await grabChannel(page, "Lightness", 0.205)
  await dragTo(0.6)
  // The mouse button is still down.
  await expect(text).toHaveValue(/^oklch\(0\.(595|6|605) 0 0\)$/)
  await expect(button).toHaveCSS("background-color", await text.inputValue())
  await dragTo(0.8)
  await expect(button).toHaveCSS("background-color", /oklch\(0\.(79|8)/)
  await page.mouse.up()
  await page.keyboard.press("Escape")
  expect(await compiles()).toBe(compilesBefore)

  // The counter does count.
  await selectPart("Button", "Size default")
  await (await openOtherClasses(page)).fill("h-20")
  await expect(button).toHaveCSS("height", "80px")
  expect(await compiles()).toBeGreaterThan(compilesBefore)
})

test("a drag renders the one field and nothing around it", async ({ page }) => {
  const renderedSince = await watchRenders(page)
  await openEditor(page)
  await openAllColors(page)
  await colorControls(page, "Main colour").swatch.click()
  const lightness = channel(page, "Lightness")
  expect(await renderedSince()).toEqual(
    expect.arrayContaining(["ColorsPanel", "ColorGroupItem", "ThemeColorField"])
  )

  // The first edit also shows the dots and makes the buttons available.
  await lightness.press("ArrowRight")
  await expect(lightness).toHaveAttribute("aria-valuetext", "0.21")
  await renderedSince()
  await page.keyboard.down("ArrowRight")
  await expect(lightness).toHaveAttribute("aria-valuetext", "0.215")

  const rendered = await renderedSince()
  const countOf = (name: string) =>
    rendered.filter((other) => other === name).length
  expect(countOf("ThemeColorField")).toBe(1)
  expect(countOf("Swatch")).toBe(1)
  expect(countOf("LivePreview")).toBe(1)
  for (const name of [
    "ColorsPanel",
    "ColorGroupItem",
    "ColorSchemeSwitch",
    "Inspector",
    "DesignNav",
    "TopBar",
  ]) {
    expect(rendered).not.toContain(name)
  }
})

test("both switches are one: the panel edits what the preview shows", async ({
  page,
}) => {
  const { sample, setColorScheme } = await openEditor(page)
  const button = sample("button/default/default")
  const { text } = colorControls(page, "Main colour")
  const inTopBar = page.getByRole("group", { name: "Colours of the preview" })
  const inPanel = page.getByRole("group", { name: "Colours to edit" })
  const expectBoth = async (scheme: "Light" | "Dark") => {
    for (const group of [inTopBar, inPanel]) {
      await expect(group.getByRole("button", { pressed: true })).toHaveText(
        new RegExp(`^${scheme}`)
      )
    }
  }
  await expectBoth("Light")

  await inPanel.getByRole("button", { name: "Dark" }).click()
  await expectBoth("Dark")
  await expect(text).toHaveValue("oklch(0.922 0 0)")
  await text.fill("#2563eb")
  await text.press("Enter")
  await expect(button).toHaveCSS("background-color", await text.inputValue())

  await setColorScheme("light")
  await expectBoth("Light")
  await expect(text).toHaveValue("oklch(0.205 0 0)")
  await expect(button).toHaveCSS("background-color", "oklch(0.205 0 0)")
})

test("the browser's search finds a colour in a closed group", async ({
  page,
}) => {
  await openEditor(page)
  const group = page.getByRole("button", { name: "Charts" })
  const closed = page.locator("[hidden=until-found]", { hasText: "chart-3" })
  await expect(group).toHaveAttribute("aria-expanded", "false")

  // What the browser does when it finds something.
  await closed.dispatchEvent("beforematch")
  await expect(group).toHaveAttribute("aria-expanded", "true")
  await expect(colorControls(page, "Chart 3").text).toBeVisible()
})

test("shows which mode has changed, and resets both", async ({ page }) => {
  await openEditor(page, {
    ...unedited,
    tokens: { shared: {}, light: {}, dark: { ring: "oklch(0.5 0.1 20)" } },
  })
  const modes = page.getByRole("group", { name: "Colours to edit" })
  const group = page.getByRole("button", { name: /^Borders and focus/ })
  const reset = page.getByRole("button", { name: "Reset light and dark" })

  // In light mode nothing has changed, and the dot on the left says otherwise.
  await expect(navItem(page, "Colours")).toContainText("changed")
  await expect(modes.getByRole("button")).toHaveText(["Light", "Darkchanged"])
  await expect(group).not.toContainText("changed")
  await modes.getByRole("button", { name: "Dark" }).click()
  await expect(group).toContainText("changed")

  await modes.getByRole("button", { name: "Light" }).click()
  await reset.click()
  await expect(modes.getByRole("button")).toHaveText(["Light", "Dark"])
  await expect(navItem(page, "Colours")).not.toContainText("changed")
  await expect(reset).toHaveAttribute("aria-disabled", "true")
})
