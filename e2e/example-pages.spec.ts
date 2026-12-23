import { expect, test } from "@playwright/test"
import type { FrameLocator, Locator, Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { resolveDesign } from "@/domain/resolve-design"
import type { EditorMessage } from "@/preview/protocol"
import { PREVIEW_VIEWS } from "@/preview/views"
import type { PreviewViewId } from "@/preview/views"
import { countCompiles, openEditor, openOtherClasses } from "./support/editor"

const unedited = createDesign(currentCatalog, "nova", "Test")

const examples = PREVIEW_VIEWS.filter(({ isExample }) => isExample)

/** The heading that shows which page is open. */
const HEADINGS: Record<PreviewViewId, string> = {
  component: "Preview",
  dashboard: "Overview",
  settings: "Settings",
  "sign-in": "Sign in to Tindlebrook",
}

for (const { id } of examples) {
  for (const scheme of ["light", "dark"] as const) {
    test(`${id} opens in ${scheme} without errors`, async ({ page }) => {
      const errors = collectErrors(page)
      const preview = await openExample(page, id)
      await send(page, { type: "color-scheme", scheme })

      await expect(preview.locator("body")).toHaveCSS(
        "background-color",
        resolveDesign(unedited, currentCatalog).tokens[scheme].background
      )
      await expect(preview.getByRole("main")).toHaveCount(1)
      await expect(preview.getByRole("heading", { level: 1 })).toHaveCount(1)
      expect(errors).toEqual([])
    })
  }

  test(`${id} fits in a narrow and in a wide preview`, async ({ page }) => {
    const preview = await openExample(page, id)

    for (const width of [640, 1300]) {
      await page.locator("iframe").evaluate((frame, px) => {
        frame.style.cssText = `position: fixed; inset: 0; width: ${px}px`
      }, width)
      await expect
        .poll(() =>
          preview.locator("html").evaluate((html) => [
            html.clientWidth,
            // How far the page scrolls sideways.
            html.scrollWidth - html.clientWidth,
          ])
        )
        .toEqual([width, 0])
    }
  })
}

test.describe("the design", () => {
  test("a theme edit shows, and typed text stays", async ({ page }) => {
    const compiles = await countCompiles(page)
    const preview = await openExample(page, "settings")
    const name = preview.getByLabel("Shop name")
    const save = preview.getByRole("button", { name: "Save changes" })
    await name.fill("Another name")
    const compilesBefore = await compiles()

    await send(page, themeOf({ light: { primary: "#ff0000" } }))

    await expect(save).toHaveCSS("background-color", "rgb(255, 0, 0)")
    await expect(name).toHaveValue("Another name")
    expect(await compiles()).toBe(compilesBefore)
  })

  test("the layout around the components follows it too", async ({ page }) => {
    const preview = await openExample(page, "dashboard")
    const sidebar = preview.getByRole("complementary")
    const heading = preview.getByRole("heading", { level: 1 })
    const total = preview.getByRole("cell", { name: "£42.00" })

    await send(
      page,
      themeOf({
        shared: { spacing: "5px", "font-heading": "Georgia, serif" },
        light: { sidebar: "#00ff00" },
      })
    )

    await expect(sidebar).toHaveCSS("background-color", "rgb(0, 255, 0)")
    await expect(sidebar).toHaveCSS("padding", "15px")
    await expect(heading).toHaveCSS("font-family", "Georgia, serif")
    // No rule has this class, so it only works if the compiler finds it in the
    // source of the page.
    await expect(total).toHaveCSS("font-variant-numeric", "tabular-nums")
  })

  test("an edited rule shows", async ({ page }) => {
    const preview = await openExample(page, "settings", {
      ...unedited,
      rules: { "cn-card-title": "text-3xl", "cn-input": "h-14 border" },
    })

    await expect(
      preview.getByRole("heading", { name: "Your shop", exact: true })
    ).toHaveCSS("font-size", "30px")
    await expect(preview.getByLabel("Shop name")).toHaveCSS("height", "56px")
  })

  // The link has Button's classes, but is no Button. The base has a radius too.
  test("an edited size shows on a link", async ({ page }) => {
    const { preview, selectPart } = await openEditor(page)
    await showExample(page, "settings")
    const link = preview.getByRole("link", { name: "Overview" })
    await expect(link.locator("svg")).toHaveCSS("width", "14px")

    await selectPart("Button", "Size sm")
    const classes = await openOtherClasses(page)
    await classes.fill(`${await classes.inputValue()} rounded-[3px]`)

    await expect(link).toHaveCSS("border-radius", "3px")
  })
})

test.describe("popups", () => {
  test("show the edited design in dark, inside the iframe", async ({
    page,
  }) => {
    const preview = await openExample(page, "dashboard", {
      ...unedited,
      tokens: { shared: {}, light: {}, dark: { popover: "#102030" } },
      rules: {
        "cn-dialog-content": "bg-popover rounded-[7px] max-w-sm",
        "cn-select-content": "bg-popover rounded-[9px]",
      },
    })
    await send(page, { type: "color-scheme", scheme: "dark" })

    await preview.getByRole("button", { name: "New order" }).click()
    const dialog = preview.getByRole("dialog", { name: "New order" })
    await expect(dialog).toHaveCSS("background-color", "rgb(16, 32, 48)")
    await expect(dialog).toHaveCSS("border-radius", "7px")
    await expect(dialog.getByLabel("Customer")).toBeFocused()
    await expectInside(dialog, page.locator("iframe"))

    await dialog.getByRole("combobox", { name: "Delivery" }).click()
    const list = preview.locator(`[data-slot="select-content"]`)
    await expect(list).toHaveCSS("background-color", "rgb(16, 32, 48)")
    await expect(list).toHaveCSS("border-radius", "9px")
    await expectInside(list, page.locator("iframe"))

    await preview.getByRole("option", { name: "Express, next day" }).click()
    await expect(dialog.getByRole("combobox")).toContainText(
      "Express, next day"
    )
  })

  test("follow an edited rule, and keep the typed text", async ({ page }) => {
    const { preview, selectPart } = await openEditor(page)
    await showExample(page, "dashboard")
    await preview.getByRole("button", { name: "New order" }).click()
    const dialog = preview.getByRole("dialog", { name: "New order" })
    await dialog.getByLabel("Customer").fill("Priya")

    await selectPart("Dialog", "Content")
    const classes = await openOtherClasses(page)
    await classes.fill(`${await classes.inputValue()} rounded-[7px]`)

    await expect(dialog).toHaveCSS("border-radius", "7px")
    await expect(dialog.getByLabel("Customer")).toHaveValue("Priya")
    await expect(classes).toBeFocused()
  })

  test("follow an edited rule, and stay scrolled", async ({ page }) => {
    // So low that the open list has to scroll.
    await page.setViewportSize({ width: 1280, height: 480 })
    const { preview, selectPart } = await openEditor(page)
    await showExample(page, "settings")
    await preview.getByRole("combobox", { name: "Time zone" }).click()
    const list = preview.getByRole("listbox")
    const last = list.getByRole("option").last()
    await expect(list.getByRole("option", { name: "London" })).toBeFocused()
    await page.keyboard.press("End")
    await expect(last).toBeInViewport()
    const scrollTop = () => list.evaluate((element) => element.scrollTop)
    const before = await scrollTop()
    expect(before).toBeGreaterThan(0)

    await selectPart("Select", "Item")
    const classes = await openOtherClasses(page)
    await classes.fill(`${await classes.inputValue()} text-[#ff0000]`)

    await expect(last).toHaveCSS("color", "rgb(255, 0, 0)")
    expect(await scrollTop()).toBe(before)
  })

  // So that people can open one, and then edit how it looks.
  for (const { popup, opener } of [
    { popup: "dialog", opener: { role: "button", name: "Close shop" } },
    { popup: "listbox", opener: { role: "combobox", name: "Time zone" } },
  ] as const) {
    test(`a ${popup} stays open while the editor is used`, async ({ page }) => {
      const preview = await openExample(page, "settings")
      const editorField = await addEditorField(page)
      await preview.getByRole(opener.role, { name: opener.name }).click()
      await expect(preview.getByRole(popup)).toBeVisible()

      await editorField.click()
      await page.keyboard.type("abc")
      await send(page, themeOf({ light: { popover: "#ff0000" } }))
      await expect(
        preview.locator("[data-slot=dialog-content],[data-slot=select-content]")
      ).toHaveCSS("background-color", "rgb(255, 0, 0)")
      await page.keyboard.type("def")

      await expect(editorField).toBeFocused()
      await expect(editorField).toHaveValue("abcdef")
      // A popup locks the scrolling of its own page only.
      await expect(preview.locator("body")).toHaveCSS("overflow", "hidden")
      expect(
        await page.evaluate(() =>
          [document.documentElement, document.body].map((element) =>
            element.getAttribute("style")
          )
        )
      ).toEqual([null, null])

      await showExample(page, "dashboard")
      await expect(preview.getByRole(popup)).toHaveCount(0)
      await expect(preview.locator("body")).toHaveCSS("overflow", "visible")
      await expect(editorField).toBeFocused()
    })
  }
})

test.describe("nothing leaves the page", () => {
  test("a form keeps the typed text", async ({ page }) => {
    const preview = await openExample(page, "settings")
    const isSamePage = await watchNavigation(preview)
    const name = preview.getByLabel("Shop name")
    const invitee = preview.getByLabel("Invite someone")

    await name.fill("Another name")
    await name.press("Enter")
    await preview.getByRole("button", { name: "Save changes" }).click()
    await preview.getByRole("button", { name: "Discard" }).click()
    await preview.getByRole("link", { name: "Overview" }).click()
    await preview.getByRole("tab", { name: "Team" }).click()
    await invitee.fill("someone@example.com")
    await preview.getByRole("button", { name: "Send invitation" }).click()
    await preview.getByRole("tab", { name: "General" }).click()

    await expect(name).toHaveValue("Another name")
    await expect(invitee).toHaveValue("someone@example.com")
    expect(await isSamePage()).toBe(true)
  })

  test("a form in a dialog keeps the typed text", async ({ page }) => {
    const preview = await openExample(page, "dashboard")
    const isSamePage = await watchNavigation(preview)
    await preview.getByRole("button", { name: "New order" }).click()
    const customer = preview.getByLabel("Customer")

    await customer.fill("Priya")
    await customer.press("Enter")
    await preview.getByRole("button", { name: "Create order" }).click()
    await preview.getByRole("link", { name: "stock list" }).click()

    await expect(customer).toHaveValue("Priya")
    expect(await isSamePage()).toBe(true)
  })

  for (const { id } of examples) {
    test(`the links in ${id} do nothing`, async ({ page, context }) => {
      const preview = await openExample(page, id)
      const isSamePage = await watchNavigation(preview)

      const links = await preview.getByRole("link").all()
      expect(links.length).toBeGreaterThan(0)

      for (const link of links) {
        await link.click()
        await link.click({ modifiers: ["ControlOrMeta"] })
        await link.click({ button: "middle" })
      }

      await expect(
        preview.getByRole("heading", { level: 1, name: HEADINGS[id] })
      ).toBeVisible()
      expect(await isSamePage()).toBe(true)
      expect(context.pages()).toHaveLength(1)
    })
  }
})

test("switching pages starts at the top and compiles nothing", async ({
  page,
}) => {
  const compiles = await countCompiles(page)
  const preview = await openExample(page, "dashboard")
  const compilesBefore = await compiles()
  const html = preview.locator("html")
  const scrollTop = () => html.evaluate(({ scrollTop: top }) => top)

  await html.evaluate((element) => element.scrollTo(0, 200))
  await expect.poll(scrollTop).toBe(200)
  await showExample(page, "settings")
  await expect.poll(scrollTop).toBe(0)
  await showExample(page, "sign-in")
  await showExample(page, "component")
  await expect(preview.getByRole("table").first()).toBeVisible()

  expect(compilesBefore).toBeGreaterThan(0)
  expect(await compiles()).toBe(compilesBefore)
})

/**
 * Opens an example in the editor's iframe. This sends what the editor sends, so
 * that these tests do not depend on the editor's controls.
 */
async function openExample(
  page: Page,
  view: PreviewViewId,
  design?: DesignSystem
): Promise<FrameLocator> {
  const { preview } = await openEditor(page, design)
  await showExample(page, view)
  return preview
}

async function showExample(page: Page, view: PreviewViewId) {
  await send(page, { type: "view", view })
  await expect(
    page
      .frameLocator("iframe")
      .getByRole("heading", { level: 1, name: HEADINGS[view] })
  ).toBeVisible()
}

async function send(page: Page, message: EditorMessage) {
  await page.evaluate((content) => {
    const preview = document.querySelector("iframe")?.contentWindow
    if (!preview) throw new Error("The page has no preview.")
    preview.postMessage(
      { designPreviewFrom: "editor", message: content },
      window.location.origin
    )
  }, message)
}

function themeOf(edit: Partial<DesignSystem["tokens"]>): EditorMessage {
  const tokens = { ...unedited.tokens, ...edit }
  const design = resolveDesign({ ...unedited, tokens }, currentCatalog)
  return { type: "theme", tokens: design.tokens }
}

/** A text field of our own on the editor's page, outside the iframe. */
async function addEditorField(page: Page): Promise<Locator> {
  await page.evaluate(() => {
    const field = document.createElement("input")
    field.ariaLabel = "Field in the editor"
    field.style.cssText = "position: fixed; inset: 0 auto auto 0; z-index: 99"
    document.body.append(field)
  })
  return page.getByLabel("Field in the editor")
}

/** Tells whether the preview is still the page it was, without a new address. */
async function watchNavigation(
  preview: FrameLocator
): Promise<() => Promise<boolean>> {
  const html = preview.locator("html")
  const historyBefore = await html.evaluate((element) => {
    element.id = "same-page"
    return window.history.length
  })
  return () =>
    html.evaluate(
      (element, before) =>
        element.id === "same-page" &&
        window.history.length === before &&
        window.location.href.endsWith("/preview"),
      historyBefore
    )
}

async function expectInside(inner: Locator, outer: Locator) {
  const [a, b] = [await inner.boundingBox(), await outer.boundingBox()]
  if (!a || !b) throw new Error("An element is not visible.")
  expect(a.x).toBeGreaterThanOrEqual(b.x)
  expect(a.y).toBeGreaterThanOrEqual(b.y)
  expect(a.x + a.width).toBeLessThanOrEqual(b.x + b.width)
  expect(a.y + a.height).toBeLessThanOrEqual(b.y + b.height)
}

function collectErrors(page: Page): Array<string> {
  const errors: Array<string> = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("requestfailed", (request) => errors.push(request.url()))
  page.on("response", (response) => {
    const status = response.status()
    if (status >= 400) errors.push(`${status} ${response.url()}`)
  })
  return errors
}
