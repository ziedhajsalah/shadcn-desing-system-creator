import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { waitForEditor } from "./support/editor"
import type { Editor } from "./support/editor"
import { waitForHydration } from "./support/hydration"
import { chooseStyle, reload } from "./support/saved-designs"
import { linkTo, sharedBanner } from "./support/sharing"

test.setTimeout(90_000)

for (const { label, tokens } of currentCatalog.styles) {
  test(`a design that starts with ${label} can be changed and shared`, async ({
    page,
    browser,
  }) => {
    await page.goto("/")
    await waitForHydration(page.getByRole("heading", { level: 1 }))
    await chooseStyle(page, label)
    const editor = await waitForEditor(page)
    const unedited = await readLook(editor)
    expect(unedited.font).toBe(asBrowserSays(tokens.shared["font-sans"]))

    await editor.select("Radius and spacing")
    // Not the radius, because Lyra and Sera have square corners.
    const spacing = page.getByRole("textbox", { name: "Spacing" })
    await spacing.fill("5")
    await spacing.press("Enter")
    const edited = { ...unedited, height: (unedited.height / 4) * 5 }
    await expect.poll(() => readLook(editor)).toEqual(edited)
    await expect(page.getByText("Saved", { exact: true })).toBeVisible()

    await reload(page)
    await expectDesign(page, label, edited)

    const other = await (await browser.newContext()).newPage()
    await other.goto(await linkTo(page))
    await expect(sharedBanner(other)).toBeVisible()
    await expectDesign(other, label, edited)
  })
}

type Look = Awaited<ReturnType<typeof readLook>>

/** The design has this style and this look, in the preview and in the controls. */
async function expectDesign(page: Page, style: string, look: Look) {
  const editor = await waitForEditor(page)
  await expect.poll(() => readLook(editor)).toEqual(look)
  await expect(page.getByText(`Based on ${style}`)).toBeVisible()
  await editor.select("Radius and spacing")
  await expect(page.getByRole("textbox", { name: "Spacing" })).toHaveValue("5")
}

/** No two styles have the same. */
function readLook({ sample }: Editor) {
  return sample("button/outline/default").evaluate((button) => {
    const style = getComputedStyle(button)
    return {
      height: parseFloat(style.height),
      radius: style.borderRadius,
      font: style.fontFamily,
      size: style.fontSize,
      background: style.backgroundColor,
      shadow: style.boxShadow,
    }
  })
}

/** In the browser's own words, the quotes are double. */
function asBrowserSays(fontFamily: string): string {
  return fontFamily.replaceAll("'", '"')
}
