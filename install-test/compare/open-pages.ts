import { expect } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"
import type { DesignSystem } from "@/domain/design-schema"
import { openEditor } from "../../e2e/support/editor"
import type { SamplePage } from "./sample-page"

/** Opens the design in the editor. */
export async function openPreview(
  page: Page,
  design: DesignSystem
): Promise<SamplePage> {
  const { preview, setColorScheme } = await openEditor(page, design)
  return { page, html: await findDocument(preview), setColorScheme }
}

/** Opens the samples in an installed project. */
export async function openInstalled(
  page: Page,
  address: string
): Promise<SamplePage> {
  await page.goto(new URL("samples", address).href)
  const html = await findDocument(page)
  return {
    page,
    html,
    setColorScheme: (scheme) =>
      html.evaluate((root, isDark) => {
        root.classList.toggle("dark", isDark)
      }, scheme === "dark"),
  }
}

/** Waits until the samples are there and have their font, which sets their width. */
async function findDocument(content: { locator: (css: string) => Locator }) {
  await expect(content.locator("[data-sample]").first()).toBeVisible()
  const html = await content.locator("html").evaluateHandle((root) => root)
  await html.evaluate(async ({ ownerDocument }) => {
    await ownerDocument.fonts.ready
  })
  return html
}
