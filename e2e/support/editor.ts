import { expect } from "@playwright/test"
import type { FrameLocator, Locator, Page } from "@playwright/test"
import type { DesignSystem } from "@/domain/design-schema"
import { packDesign } from "@/domain/link/pack-design"
import type { ColorScheme } from "@/preview/protocol"

export interface Editor {
  /** The page inside the preview iframe. */
  readonly preview: FrameLocator
  /** A component in the preview, such as `sample("button/outline/lg")`. */
  readonly sample: (name: string) => Locator
  /** Shows the preview in light or dark. */
  readonly setColorScheme: (scheme: ColorScheme) => Promise<void>
}

/**
 * Opens the editor and waits until the preview shows the design: the one given,
 * or an unedited one.
 */
export async function openEditor(
  page: Page,
  design?: DesignSystem
): Promise<Editor> {
  await page.goto(design ? `/editor#${payloadOf(design)}` : "/editor")
  const preview = page.frameLocator(`iframe[title="Preview"]`)
  const sample = (name: string) =>
    preview.locator(`[data-sample="${name}"] > *`)
  await expect(sample("button/default/default")).toBeVisible()
  return {
    preview,
    sample,
    setColorScheme: async (scheme) => {
      const isDark = scheme === "dark"
      await page.getByRole("radio", { name: isDark ? "Dark" : "Light" }).check()
      await expect(preview.locator("html")).toHaveClass(isDark ? "dark" : "")
    },
  }
}

/**
 * Counts the compiles the page asks its worker for. Call this before opening the
 * page.
 */
export async function countCompiles(
  page: Page
): Promise<() => Promise<number>> {
  await page.addInitScript(() => {
    Worker.prototype.postMessage = new Proxy(Worker.prototype.postMessage, {
      apply(postMessage, worker, args) {
        performance.mark("compile")
        return Reflect.apply(postMessage, worker, args)
      },
    })
  })
  return () =>
    page.evaluate(() => performance.getEntriesByName("compile").length)
}

/** The part of a design's link that holds the design. */
export function payloadOf(design: DesignSystem): string {
  const packed = packDesign(design)
  if (!packed.ok) throw new Error(packed.error.message)
  return packed.value.payload
}
