import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { navItem, openEditor, openOtherClasses, paste } from "./support/editor"

const unedited = createDesign(currentCatalog, "nova", "Test")

/** The preview shows a Button first, and Nova's has no shadow. */
const withShadows: DesignSystem = {
  ...unedited,
  rules: {
    "cn-button-variant-default": "shadow-sm",
    "cn-button-variant-outline": "shadow-md",
    "cn-button-variant-secondary": "shadow-lg",
    "cn-button-variant-ghost": "shadow-xl",
  },
}

const NOVA_SM = "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)"

async function openShadows(page: Page, design = withShadows) {
  const editor = await openEditor(page, design)
  await editor.select("Shadows")
  const panel = page.getByRole("region", { name: "Shadows", exact: true })
  const size = (name: string) =>
    panel
      .getByRole("group", { name: "Shadow size" })
      .getByRole("button", { name: new RegExp(`^${name}( changed)?$`) })
  return {
    ...editor,
    size,
    /** The small sample of a size in the panel. */
    panelSample: (name: string) =>
      size(name).locator("[data-slot=shadow-sample]"),
    slider: (name: string) => panel.getByRole("slider", { name }),
    number: (name: string) =>
      panel.getByRole("textbox", { name: `${name} in` }),
    color: panel.getByRole("textbox", { name: "Colour" }),
    css: panel.getByRole("textbox", { name: "CSS" }),
    choice: (name: string) => panel.getByRole("button", { name, exact: true }),
    changed: page
      .getByRole("navigation")
      .getByRole("listitem")
      .filter({ hasText: "changed" }),
    undo: page.getByRole("button", { name: "Undo" }),
  }
}

for (const [name, button] of [
  ["sm", "button/default/default"],
  ["md", "button/outline/default"],
  ["lg", "button/secondary/default"],
  ["xl", "button/ghost/default"],
] as const) {
  test(`shadow-${name} shows in the preview and the panel`, async ({
    page,
  }) => {
    const { sample, size, panelSample, number } = await openShadows(page)
    await size(name).click()

    await number("Blur").fill("33")
    await number("Sideways").fill("-7")

    // The second layer has a blur and a distance in proportion.
    const shadow = /rgba?\(0, 0, 0, 0\.1\)|oklch\(0 0 0 \/ 0\.1\)/
    for (const shown of [sample(button), panelSample(name)]) {
      await expect(shown).toHaveCSS("box-shadow", /-7px \d+px 33px /)
      await expect(shown).toHaveCSS("box-shadow", shadow)
    }
    await expect(size(name)).toHaveAccessibleName(`${name} changed`)
    await expect(navItem(page, "Shadows")).toHaveAccessibleName(/changed$/)
  })
}

test("the sample in the panel does not wait for the preview", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Worker.prototype.postMessage = new Proxy(Worker.prototype.postMessage, {
      apply(postMessage, worker, args) {
        if (document.documentElement.dataset.compiler === "stuck") return
        return Reflect.apply(postMessage, worker, args)
      },
    })
  })
  const { sample, panelSample, slider } = await openShadows(page)
  const button = sample("button/default/default")
  const before = await button.evaluate((it) => getComputedStyle(it).boxShadow)
  await page.evaluate(() => {
    document.documentElement.dataset.compiler = "stuck"
  })

  await slider("Blur").press("End")

  await expect(panelSample("sm")).toHaveCSS("box-shadow", / 64px /)
  await expect(button).toHaveCSS("box-shadow", before)
})

test("a drag shows on its way, and is one step to undo", async ({ page }) => {
  const { sample, slider, changed, undo, css } = await openShadows(page)
  const button = sample("button/default/default")
  const thumb = await slider("Distance").locator("..").boundingBox()
  if (!thumb) throw new Error("The slider has no thumb.")
  const x = thumb.x + thumb.width / 2
  const y = thumb.y + thumb.height / 2

  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 20, y, { steps: 5 })
  await expect(button).toHaveCSS("box-shadow", / 0px (9|1\d)px 3px /)
  await page.mouse.move(x + 60, y, { steps: 10 })
  await expect(button).toHaveCSS("box-shadow", / 0px (2|3)\dpx 3px /)
  await page.mouse.up()
  await expect(changed).toHaveCount(2)

  await undo.click()
  await expect(css).toHaveValue(NOVA_SM)
  await expect(button).toHaveCSS("box-shadow", / 0px 1px 3px /)
  await expect(undo).toHaveAttribute("aria-disabled", "true")
})

test("back at the start by hand is not a change", async ({ page }) => {
  const { slider, color, css, changed } = await openShadows(page, unedited)

  // All the way down, where both layers are the same, and back.
  await slider("Blur").press("Home")
  await expect(css).toHaveValue(/^0 1px 0 0 oklch/)
  await expect(changed).toHaveCount(1)
  for (const _ of [1, 2, 3]) await slider("Blur").press("ArrowRight")
  await expect(css).toHaveValue(NOVA_SM)
  await expect(changed).toHaveCount(0)

  await color.fill("#ff000080")
  await color.press("Enter")
  await expect(changed).toHaveCount(1)
  await color.fill("#0000001a")
  await color.press("Enter")
  await expect(css).toHaveValue(/10.2%/)
  await color.fill("rgb(0 0 0 / 10%)")
  await color.press("Enter")
  await expect(css).toHaveValue(NOVA_SM)
  await expect(changed).toHaveCount(0)
})

test("a slider can go to 0 and back without making the layers equal", async ({
  page,
}) => {
  const { slider, css } = await openShadows(page, unedited)
  await css.fill("0 2px 8px 0 #f00, 0 9px 32px 0 #00f")
  await css.press("Enter")

  await slider("Blur").press("Home")
  await expect(css).toHaveValue(/^0 2px 0 0 .*, 0 9px 0 0 /)
  await slider("Blur").press("End")
  await expect(css).toHaveValue(/^0 2px 16px 0 .*, 0 9px 64px 0 /)
})

test("no shadow leaves the focus ring alone, and can be undone by hand", async ({
  page,
}) => {
  const { sample, choice, css, slider, number } = await openShadows(page)
  const button = sample("button/default/default")
  await number("Distance").fill("12")
  await expect(button).toHaveCSS("box-shadow", / 0px 12px /)

  await choice("None").click()
  await expect(css).toHaveValue("0 0 #0000")
  await expect(slider("Distance")).toHaveCount(0)
  await expect(button).not.toHaveCSS("box-shadow", / 12px /)
  await button.evaluate((it) => (it as HTMLElement).focus())
  await page.keyboard.press("Shift")
  await expect(button).toHaveCSS("box-shadow", / 0px 0px 0px 3px/)

  await choice("Shadow").click()
  await expect(number("Distance")).toHaveValue("12")
  await expect(button).toHaveCSS("box-shadow", / 0px 12px /)
})

test("a colour with an opacity goes to every layer", async ({ page }) => {
  const { sample, color, number, css } = await openShadows(page)
  await color.fill("oklch(0.6 0.2 30 / 40%)")
  await color.press("Enter")

  await expect(css).toHaveValue(
    "0 1px 3px 0 oklch(0.6 0.2 30 / 40%), 0 1px 2px -1px oklch(0.6 0.2 30 / 40%)"
  )
  await expect(sample("button/default/default")).toHaveCSS(
    "box-shadow",
    /oklch\(0\.6 0\.2 30 \/ 0\.4\) 0px 1px 3px 0px, oklch\(0\.6 0\.2 30 \/ 0\.4\) 0px 1px 2px -1px$/
  )
  await expect(number("Opacity")).toHaveValue("40")
  await number("Opacity").fill("80")
  await expect(color).toHaveValue("oklch(0.6 0.2 30 / 80%)")
})

test("takes a shadow from somewhere else", async ({ page }) => {
  const { sample, css, number, undo } = await openShadows(page)
  await css.fill("box-shadow: inset 0 2px 4px #0f08, 3px 3px 0 1px #00f;")
  await css.press("Enter")

  await expect(css).toHaveValue(
    /^inset 0 2px 4px 0 oklch\(.*\), 3px 3px 0 1px /
  )
  await expect(sample("button/default/default")).toHaveCSS(
    "box-shadow",
    / 0px 2px 4px 0px inset, .* 3px 3px 0px 1px$/
  )
  await expect(number("Blur")).toHaveValue("4")
  await undo.click()
  await expect(css).toHaveValue(NOVA_SM)
})

test.describe("a new shadow as CSS is one step for the undo keys", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] })

  for (const how of ["typed", "pasted"] as const) {
    test(`when it is ${how}`, async ({ page }) => {
      const { css, undo } = await openShadows(page)
      if (how === "pasted") await paste(css, "0 0 4px #f00")
      else {
        await css.selectText()
        await page.keyboard.type("0 0 4px #f00")
        await page.keyboard.press("Enter")
      }
      await expect(css).toHaveValue(/^0 0 4px 0 oklch\(/)
      await expect(css).toBeFocused()

      await page.keyboard.press("Control+z")
      await expect(css).toHaveValue(NOVA_SM)
      await expect(undo).toHaveAttribute("aria-disabled", "true")
      await page.keyboard.press("Control+y")
      await expect(css).toHaveValue(/^0 0 4px 0 oklch\(/)
    })
  }
})

test("says what is wrong with a shadow, and keeps the old one", async ({
  page,
}) => {
  const { css, changed, undo } = await openShadows(page, unedited)
  await css.fill("0 1px 2px url(x)")
  // Not while someone types.
  await expect(css).toHaveAttribute("aria-invalid", "false")
  await css.press("Enter")

  await expect(css).toHaveAttribute("aria-invalid", "true")
  await expect(css).toHaveAccessibleDescription(/.+/)
  await expect(page.getByRole("alert").filter({ hasText: "url" })).toBeVisible()
  await expect(changed).toHaveCount(0)
  await expect(undo).toHaveAttribute("aria-disabled", "true")

  await css.press("Escape")
  await expect(css).toHaveValue(NOVA_SM)
  await expect(css).toHaveAttribute("aria-invalid", "false")
})

test("says where a size is used, from the rules of the design", async ({
  page,
}) => {
  const { size, select, selectPart } = await openShadows(page, unedited)
  await expect(page.getByText("Used by Tabs (Trigger).")).toBeVisible()
  await size("md").click()
  await expect(page.getByText("Used by Select (Content).")).toBeVisible()
  await size("xl").click()
  await expect(page.getByText(/^No component uses it\./)).toBeVisible()

  await selectPart("Button", "Size lg")
  await (await openOtherClasses(page)).fill("h-14 hover:shadow-xl/50")
  await select("Shadows")
  await size("xl").click()
  await expect(page.getByText("Used by Button (Size lg).")).toBeVisible()
})

test("a value that is not a list of shadows is kept", async ({ page }) => {
  const { css, slider, undo } = await openShadows(page, {
    ...withShadows,
    tokens: { shared: { "shadow-sm": "var(--x)" }, light: {}, dark: {} },
  })
  await expect(css).toHaveValue("var(--x)")
  await expect(slider("Blur")).toHaveCount(0)
  await css.focus()
  await css.blur()
  await expect(undo).toHaveAttribute("aria-disabled", "true")

  await page.getByRole("button", { name: "Reset shadow-sm" }).click()
  await expect(css).toHaveValue(NOVA_SM)
  await expect(css).toBeFocused()
  await expect(slider("Blur")).toBeVisible()
})
