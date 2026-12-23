import { expect, test } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import {
  closeList,
  navItem,
  openEditor,
  openEditorAt,
  openOtherClasses,
  panelField,
} from "./support/editor"

test("lists what can be edited, and shows its controls", async ({ page }) => {
  const { select } = await openEditor(page)
  const components = currentCatalog.components.map(({ label }) => label)
  expect(components).toHaveLength(8)
  await expect(page.getByRole("navigation").getByRole("listitem")).toHaveText([
    // With the button that skips the rest of the list.
    /^Colours/,
    "Radius and spacing",
    "Fonts",
    "Shadows",
    ...components,
  ])
  await expect(navItem(page, "Colours")).toHaveAttribute("aria-current", "true")

  for (const { label, parts } of currentCatalog.components) {
    await select(label)
    await expect(
      page.getByRole("region", { name: label, exact: true })
    ).toBeVisible()
    await expect(navItem(page, label)).toHaveAttribute("aria-current", "true")
    await expect(page.getByRole("combobox", { name: "Part" })).toContainText(
      parts[0]?.label ?? "no such part"
    )
  }
})

test("light and dark are for the preview only", async ({ page }) => {
  const { sample, setColorScheme } = await openEditor(page)
  const button = sample("button/default/default")
  const editor = page.locator("html")
  const background = () =>
    editor.evaluate(({ ownerDocument }) => {
      const { backgroundColor, colorScheme } = getComputedStyle(
        ownerDocument.body
      )
      return { backgroundColor, colorScheme }
    })
  const before = await background()
  await expect(button).toHaveCSS("background-color", "oklch(0.205 0 0)")

  await setColorScheme("dark")
  await expect(button).toHaveCSS("background-color", "oklch(0.922 0 0)")
  await expect(editor).not.toHaveClass(/dark/)
  expect(await background()).toEqual(before)

  await setColorScheme("light")
  await expect(button).toHaveCSS("background-color", "oklch(0.205 0 0)")
})

test("a dot marks what differs from the starting style", async ({ page }) => {
  const { select, selectPart } = await openEditorAt(page, "Radius and spacing")
  const items = page.getByRole("navigation").getByRole("listitem")
  const changed = items.filter({ hasText: "changed" })
  await expect(changed).toHaveCount(0)

  await page.getByRole("slider", { name: "Spacing" }).press("ArrowRight")
  await selectPart("Tabs", "Trigger")
  await (await openOtherClasses(page)).fill("underline")

  // The name is what a screen reader says.
  await expect(changed).toHaveCount(2)
  for (const label of ["Radius and spacing", "Tabs"]) {
    const item = page.getByRole("button", { name: `${label} changed` })
    await expect(item.locator("[aria-hidden]")).toBeVisible()
  }

  await page.getByRole("combobox", { name: "Part" }).click()
  await expect(
    page.getByRole("option").filter({ hasText: "changed" })
  ).toHaveText("Triggerchanged")
  await closeList(page)

  // Back at the start by hand is the same as never changed.
  await select("Radius and spacing")
  await page.getByRole("slider", { name: "Spacing" }).press("ArrowLeft")
  await expect(changed).toHaveCount(1)
})

test("the preview can show each example page", async ({ page }) => {
  const { preview, sample } = await openEditor(page)
  const button = sample("button/default/default")
  const views = page.getByRole("group", { name: "Preview", exact: true })

  for (const [view, heading] of [
    ["Dashboard", "Overview"],
    ["Settings", "Settings"],
    ["Sign-in", "Sign in to Tindlebrook"],
  ] as const) {
    await views.getByRole("button", { name: view }).click()
    await expect(
      preview.getByRole("heading", { level: 1, name: heading })
    ).toBeVisible()
    await expect(button).toBeHidden()
  }
  await views.getByRole("button", { name: "Component" }).click()
  await expect(button).toBeVisible()
})

test("Share says why it does not work yet", async ({ page }) => {
  await openEditor(page)
  const share = page.getByRole("button", { name: "Share" })

  await expect(share).toHaveAttribute("aria-disabled", "true")
  await expect(share).toHaveAccessibleDescription(
    "Share links are not available yet."
  )
  await share.focus()
  await expect(share).toBeFocused()
  await share.hover()
  await expect(
    page.getByText("Share links are not available yet.").filter({
      visible: true,
    })
  ).toBeVisible()
})

test("every control can be reached with the keyboard", async ({ page }) => {
  await openEditor(page)
  const inspector = page.getByRole("region", { name: "Colours" })
  const mainColour = inspector.getByRole("textbox", {
    name: "Main colour",
    exact: true,
  })

  // Before anything is changed, so also with nothing to undo or reset.
  for (const control of [
    page.getByRole("link", { name: "Home" }),
    page.getByRole("button", { name: "Design: My design" }),
    page.getByRole("button", { name: "Undo" }),
    page.getByRole("button", { name: "Redo" }),
    page.getByRole("banner").getByRole("button", { name: "Light" }),
    page.getByRole("button", { name: "Share" }),
    page.getByRole("button", { name: "Export" }),
    navItem(page, "Colours"),
    page.getByRole("button", { name: "Go to the controls" }),
    navItem(page, "Radius and spacing"),
    navItem(page, "Fonts"),
    navItem(page, "Shadows"),
    ...currentCatalog.components.map(({ label }) => navItem(page, label)),
    page.getByRole("button", { name: "Reset all changes" }),
    inspector.getByRole("button", { name: "Reset" }),
    inspector.getByRole("button", { name: "Light", exact: true }),
    inspector.getByRole("button", { name: "Buttons, links, errors" }),
    inspector.getByRole("button", { name: /^Main colour: open/ }),
    mainColour,
  ]) {
    await page.keyboard.press("Tab")
    await expect(control).toBeFocused()
  }

  await navItem(page, "Radius and spacing").press("Enter")
  const spacing = page.getByRole("region", { name: "Radius and spacing" })
  await spacing.getByRole("button", { name: "Reset" }).focus()
  for (const control of [
    spacing.getByRole("textbox", { name: "Radius" }),
    spacing.getByRole("slider", { name: "Radius" }),
    spacing.getByRole("textbox", { name: "Spacing" }),
    spacing.getByRole("slider", { name: "Spacing" }),
    page.getByRole("button", { name: "Component", exact: true }),
  ]) {
    await page.keyboard.press("Tab")
    await expect(control).toBeFocused()
  }

  await navItem(page, "Button").press("Enter")
  await page.getByRole("combobox", { name: "Part" }).focus()
  for (const control of [
    page.getByRole("combobox", { name: "State" }),
    panelField(page, "Height in pixels"),
    panelField(page, "Horizontal padding in pixels"),
  ]) {
    await page.keyboard.press("Tab")
    await expect(control).toBeFocused()
  }
})

test("the slider shows that it has the focus", async ({ page }) => {
  await openEditorAt(page, "Radius and spacing")
  const thumb = page
    .getByRole("slider", { name: "Radius" })
    .locator("..")
    .and(page.locator("[data-slot=slider-thumb]"))
  const ring = /0px 0px 0px 3px/
  await expect(thumb).not.toHaveCSS("box-shadow", ring)
  await page.getByRole("textbox", { name: "Radius" }).press("Tab")

  await expect(thumb).toHaveCSS("box-shadow", ring)
})

for (const width of [1280, 1024, 768, 390, 360]) {
  test(`nothing is cut off at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 })
    const { select } = await openEditor(page)
    const isWhole = await page
      .getByTitle("My design")
      .evaluate((name) => name.scrollWidth <= name.clientWidth)
    expect(isWhole).toBe(true)

    for (const item of [
      "Colours",
      "Radius and spacing",
      "Fonts",
      "Shadows",
      "Card",
    ]) {
      await select(item)
      const cutOff = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            "button, input, textarea, iframe, p, code"
          ),
        ]
          .filter((element) => {
            const { left, right } = element.getBoundingClientRect()
            return left < 0 || right > document.documentElement.clientWidth
          })
          .map((element) => element.outerHTML)
      )
      expect(cutOff).toEqual([])
    }
    // Scrolls to it if it has to, and fails if that does not help.
    await (await openOtherClasses(page)).click()
    await page.getByRole("button", { name: "Dashboard" }).click()
    await page.getByRole("button", { name: "Reset all changes" }).hover({
      // Nothing to reset, and still there.
      force: true,
    })
  })
}
