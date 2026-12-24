import { expect } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"
import type { DesignSystem } from "@/domain/design-schema"
import { startingStyle } from "@/domain/starting-style"
import { openEditor } from "../../e2e/support/editor"
import { catalogOf } from "../../e2e/support/older-version"
import { openDevTools } from "./dev-tools"
import type { SamplePage } from "./sample-page"

/** Opens the design in the editor. */
export async function openPreview(
  page: Page,
  design: DesignSystem
): Promise<SamplePage> {
  const { preview, setColorScheme } = await openEditor(page, design)
  const html = await findDocument(preview)
  return { page, html, devTools: await openDevTools(page), setColorScheme }
}

/** Opens the samples in a project that the design is installed in. */
export async function openInstalled(
  page: Page,
  address: string,
  design: DesignSystem
): Promise<SamplePage> {
  const { rules } = startingStyle(design, catalogOf(design))
  const samples = new URL("samples", address)
  for (const id of Object.keys(rules)) samples.searchParams.append("rule", id)
  await page.goto(samples.href)
  const html = await findDocument(page)
  return {
    page,
    html,
    devTools: await openDevTools(page),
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
