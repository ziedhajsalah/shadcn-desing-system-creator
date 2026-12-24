import { expect, test } from "@playwright/test"
import { choose } from "./support/controls"
import {
  FIRST_LOAD,
  navItem,
  openEditor,
  openEditorAt,
  openOtherClasses,
  panelField,
  waitForEditor,
} from "./support/editor"
import { waitForHydration } from "./support/hydration"
import {
  chooseWithArrows,
  enter,
  goToControlsOf,
  pressUntilFocused,
  previewHasFocus,
} from "./support/keyboard"
import {
  designCalled,
  designMenu,
  fillStorage,
  openAddress,
  showRadius,
  storeDesigns,
} from "./support/saved-designs"
import { expectView } from "./support/views"

/** What the editor makes of #2563eb. */
const BLUE = "oklch(0.54615 0.21521 262.881)"

test("a design can be made and exported with only the keyboard", async ({
  page,
  context,
  request,
}) => {
  test.setTimeout(90_000)
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  const { keyboard } = page
  const inspector = page.locator("#inspector")

  // Choose a style.
  await page.goto("/")
  const start = page.getByRole("link", { name: "Start with Nova" })
  await waitForHydration(start)
  await enter(page, start)
  await expect(designMenu(page)).toBeFocused({ timeout: FIRST_LOAD })
  const { preview, sample } = await waitForEditor(page)
  const button = sample("button/default/default")

  // A theme colour.
  await goToControlsOf(page, "Colours")
  await pressUntilFocused(
    page,
    inspector.getByRole("textbox", { name: "Main colour", exact: true })
  )
  await keyboard.press("ControlOrMeta+a")
  await keyboard.type("#2563eb")
  await keyboard.press("Enter")
  await expect(button).toHaveCSS("background-color", BLUE)

  // The radius, from 10 to 12.
  await goToControlsOf(page, "Radius and spacing", "Shift+Tab")
  await pressUntilFocused(
    page,
    inspector.getByRole("slider", { name: "Radius" })
  )
  await keyboard.press("ArrowRight")
  await keyboard.press("ArrowRight")
  await expect(button).toHaveCSS("border-radius", "12px")

  // A font.
  await goToControlsOf(page, "Fonts", "Shift+Tab")
  await enter(page, inspector.getByRole("combobox", { name: "Body" }))
  await chooseWithArrows(page, "option", /^Figtree/)
  await expect(button).toHaveCSS("font-family", /^"Figtree Variable"/)

  // One part of a component, while the pointer is on it.
  const outline = sample("button/outline/default/hover")
  await goToControlsOf(page, "Button", "Shift+Tab")
  await enter(page, inspector.getByRole("combobox", { name: "Part" }))
  await chooseWithArrows(page, "option", "Variant outline")
  await enter(page, inspector.getByRole("combobox", { name: "State" }))
  await chooseWithArrows(page, "option", "Hover")

  // A number, a colour and a radius.
  const borderWidth = panelField(page, "Border width in pixels")
  await pressUntilFocused(page, borderWidth)
  await keyboard.press("ControlOrMeta+a")
  await keyboard.type("3")
  await keyboard.press("Enter")
  await expect(outline).toHaveCSS("border-width", "3px")
  await enter(page, inspector.getByRole("combobox", { name: /^Background/ }))
  await expect(
    page.getByRole("combobox", { name: "Find a colour" })
  ).toBeFocused()
  await keyboard.type("delet")
  await expect(page.getByRole("option")).toHaveCount(1)
  await keyboard.press("Enter")
  await expect(outline).toHaveCSS("background-color", /oklch\(0\.577 /)
  const radius = inspector.getByRole("combobox", { name: "Corner radius" })
  await enter(page, radius, "Shift+Tab")
  await chooseWithArrows(page, "option", /^None/)
  await expect(outline).toHaveCSS("border-radius", "0px")

  // Undo, redo and reset.
  await keyboard.press("ControlOrMeta+z")
  await expect(outline).toHaveCSS("border-radius", "12px")
  await keyboard.press("ControlOrMeta+Shift+z")
  await expect(outline).toHaveCSS("border-radius", "0px")
  await enter(page, page.getByRole("button", { name: "Reset Border width" }))
  await expect(outline).toHaveCSS("border-width", "1px")
  await expect(borderWidth).toBeFocused()

  // Dark, and back at the top.
  const scheme = page.getByRole("group", { name: "Colours of the preview" })
  await pressUntilFocused(
    page,
    scheme.getByRole("button", { name: "Light" }),
    "Shift+Tab"
  )
  await pressUntilFocused(
    page,
    scheme.getByRole("button", { name: "Dark" }),
    "ArrowRight"
  )
  await keyboard.press("Enter")
  await expect(preview.locator("html")).toHaveClass("dark")
  await expect(button).toHaveCSS("background-color", "oklch(0.922 0 0)")

  await enter(page, designMenu(page), "Shift+Tab")
  await chooseWithArrows(page, "menuitem", "Rename…")
  await expect(page.getByRole("textbox", { name: "Name" })).toBeFocused()
  await keyboard.press("ControlOrMeta+a")
  await keyboard.type("Acme")
  await keyboard.press("Enter")
  await expect(designMenu(page)).toBeFocused()
  await expect(designMenu(page)).toContainText("Acme")

  await enter(page, page.getByRole("button", { name: "Export" }))
  const dialog = page.getByRole("dialog", { name: "Export" })
  await enter(page, dialog.getByRole("button", { name: "Copy command" }))
  await expect(dialog.getByRole("status")).toHaveText("Copied.")
  const command = await page.evaluate(() => navigator.clipboard.readText())
  await keyboard.press("Escape")
  await expect(page.getByRole("button", { name: "Export" })).toBeFocused()

  // What shadcn's CLI gets when someone runs the command.
  const link = /^npx shadcn@latest add "(.+)"$/.exec(command)?.[1] ?? ""
  const item = await (await request.get(link)).json()
  expect(item).toMatchObject({
    cssVars: { light: { primary: BLUE, radius: "0.75rem" } },
    files: expect.arrayContaining([
      expect.objectContaining({
        path: "registry/ui/button.tsx",
        content: expect.stringMatching(
          /outline:\s*"[^"]*hover:rounded-none[^"]*"/
        ),
      }),
    ]),
  })
})

test.describe("the preview", () => {
  test("can be skipped, and so can the list on the left", async ({ page }) => {
    await openEditor(page)
    const inspector = page.locator("#inspector")
    await navItem(page, "Select").press("Enter")
    await page.keyboard.press("Tab")
    await page.keyboard.press("Enter")
    await expect(inspector).toBeFocused()
    await pressUntilFocused(page, page.getByRole("combobox", { name: "Part" }))

    await pressUntilFocused(
      page,
      page.getByRole("button", { name: "Component", exact: true })
    )
    await page.keyboard.press("Tab")
    const skip = page.getByRole("button", { name: "Skip the preview" })
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport({ ratio: 1 })
    await page.keyboard.press("Enter")
    await expect(inspector).toBeFocused()
  })

  // With samples that are always open. A real dialog keeps the focus in it.
  test("lets the keyboard through, and Escape leaves it", async ({ page }) => {
    await openEditorAt(page, "Dialog")
    const skip = page.getByRole("button", { name: "Skip the preview" })
    const views = page.getByRole("button", { name: "Component", exact: true })
    await views.focus()
    await pressUntilFocused(page, skip)

    await page.keyboard.press("Tab")
    expect(await previewHasFocus(page)).toBe(true)
    await page.keyboard.press("Shift+Tab")
    await expect(skip).toBeFocused()

    await page.keyboard.press("Tab")
    await page.keyboard.press("Tab")
    await page.keyboard.press("Tab")
    expect(await previewHasFocus(page)).toBe(true)
    await page.keyboard.press("Escape")
    await expect(page.locator("#inspector")).toBeFocused()

    // The other way out is behind the last sample. The page starts again there.
    await pressUntilFocused(page, skip)
    await pressUntilFocused(page, page.getByRole("link", { name: "Home" }))
  })

  test("first closes what is open in it", async ({ page }) => {
    const { preview } = await openEditor(page)
    const inspector = page.locator("#inspector")
    await page.getByRole("button", { name: "Settings" }).click()
    await expectView(preview, "settings")
    const zone = preview.getByRole("combobox", { name: "Time zone" })
    await zone.press("Enter")
    await expect(
      preview.getByRole("option").and(preview.locator(":focus"))
    ).toHaveCount(1)

    await page.keyboard.press("Escape")
    await expect(preview.getByRole("option")).toHaveCount(0)
    await expect(zone).toBeFocused()
    expect(await previewHasFocus(page)).toBe(true)
    await page.keyboard.press("Escape")
    await expect(inspector).toBeFocused()

    await preview.getByRole("button", { name: "Close shop" }).press("Enter")
    const dialog = preview
      .getByRole("dialog")
      .or(preview.getByRole("alertdialog"))
    await expect(dialog).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(dialog).toHaveCount(0)
    expect(await previewHasFocus(page)).toBe(true)
  })
})

test.describe("the focus goes on", () => {
  const acme = designCalled("Acme")
  const bolt = designCalled("Bolt")

  test("in the menu of the design", async ({ page }) => {
    await storeDesigns(page, { acme, bolt })
    await openAddress(page, "/editor?design=acme")
    const menu = designMenu(page)
    const chooseItem = async (item: string | RegExp) => {
      await menu.press("Enter")
      await chooseWithArrows(page, "menuitem", item)
    }

    await chooseItem(/Bolt/)
    await expect(menu).toContainText("Bolt")
    await expect(menu).toBeFocused()

    await chooseItem("Delete this design…")
    await expect(page.getByRole("alertdialog")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(menu).toBeFocused()

    await chooseItem("Delete this design…")
    await enter(page, page.getByRole("button", { name: "Delete", exact: true }))
    await expect(menu).toContainText("Acme")
    await expect(menu).toBeFocused()

    await chooseItem("New design…")
    const styles = page.getByRole("heading", { name: "Start a new design" })
    await expect(styles).toBeFocused()
    await expect(styles).toBeInViewport()
    await enter(page, page.getByRole("link", { name: "Start with Lyra" }))
    await expect(menu).toContainText("My design")
    await expect(menu).toBeFocused()

    // The page is the same, but nobody asked for the styles.
    await enter(page, page.getByRole("link", { name: "Home" }), "Shift+Tab")
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused()
  })

  test("to the title of a page", async ({ page }) => {
    await storeDesigns(page, { acme: "{", bolt })
    await openAddress(page, "/editor?design=bolt")
    await waitForHydration(designMenu(page))
    // As after every page load.
    await expect(page.locator("body")).toBeFocused()

    await page.getByRole("link", { name: "Home" }).press("Enter")
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused()
    await page.getByRole("link", { name: /Damaged design/ }).press("Enter")
    await expect(
      page.getByRole("heading", { name: "cannot be opened" })
    ).toBeFocused()
  })

  test("when undo removes the button that has it", async ({ page }) => {
    await openEditorAt(page, "Radius and spacing")
    await page.getByRole("slider", { name: "Radius" }).press("ArrowRight")
    await page.getByRole("button", { name: "Reset Radius" }).focus()
    await page.keyboard.press("ControlOrMeta+z")
    await expect(page.getByRole("textbox", { name: "Radius" })).toBeFocused()

    await navItem(page, "Button").click()
    const gap = panelField(page, "Gap in pixels")
    await gap.fill("4")
    await gap.press("Enter")
    await page.getByRole("button", { name: "Reset Gap" }).focus()
    await page.keyboard.press("ControlOrMeta+z")
    await expect(gap).toHaveValue("")
    await expect(gap).toBeFocused()
  })

  test("when a line goes that only some values have", async ({ page }) => {
    await openEditorAt(page, "Button")
    const radius = page.getByRole("combobox", { name: "Corner radius" })
    await choose(radius, "Other size")
    const pixels = panelField(page, "Corner radius in pixels")
    await pixels.fill("")
    await pixels.press("Enter")
    await expect(pixels).toHaveCount(0)
    await expect(radius).toBeFocused()

    await page.keyboard.press("ControlOrMeta+z")
    await pixels.focus()
    await page.keyboard.press("ControlOrMeta+z")
    await expect(pixels).toHaveCount(0)
    await expect(radius).toBeFocused()
  })

  test("when a problem is solved", async ({ page }) => {
    await storeDesigns(page, { acme })
    await openAddress(page, "/editor?design=acme")
    const { slider } = await showRadius(page)
    await fillStorage(page)
    await slider.press("ArrowRight")
    const tryAgain = page.getByRole("button", { name: "Try again" })
    await expect(tryAgain).toBeVisible()
    await enter(page, tryAgain, "Shift+Tab")
    await expect(tryAgain).toBeFocused()

    await page.evaluate(() => localStorage.removeItem("filler"))
    await page.keyboard.press("Enter")
    await expect(tryAgain).toHaveCount(0)
    await expect(designMenu(page)).toBeFocused()
  })

  test("to a part with a class that does not work", async ({ page }) => {
    await openEditorAt(page, "Button")
    await (await openOtherClasses(page)).fill("nonsense-class")
    await navItem(page, "Card").press("Enter")
    const goTo = page.getByRole("button", { name: "Go to Base" })
    await expect(goTo).toBeVisible()

    // It lies over the end of the preview, and is before it for the keyboard.
    await enter(page, goTo)
    await expect(page.locator("#inspector")).toBeFocused()
  })
})
