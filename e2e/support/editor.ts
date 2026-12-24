import { expect } from "@playwright/test"
import type { FrameLocator, Locator, Page } from "@playwright/test"
import type { DesignSystem } from "@/domain/design-schema"
import { packDesign } from "@/domain/link/pack-design"
import type { ColorScheme } from "@/preview/protocol"
import { waitForAnimations } from "./animations"

export interface Editor {
  /** The page inside the preview iframe. */
  readonly preview: FrameLocator
  /** A component in the preview, such as `sample("button/outline/lg")`. */
  readonly sample: (name: string) => Locator
  /** Shows the preview in light or dark. */
  readonly setColorScheme: (scheme: ColorScheme) => Promise<void>
  /** Selects what to edit, such as "Radius and spacing" or "Button". */
  readonly select: (item: string) => Promise<void>
  /** Selects a part of a component, such as "Button" and "Size lg". */
  readonly selectPart: (component: string, part: string) => Promise<void>
}

/**
 * In milliseconds. A dev server that has just started builds the editor, the
 * preview and Tailwind on the first visit. With other programs running, that can
 * take longer than the usual 5 seconds.
 */
export const FIRST_LOAD = 30_000

/**
 * Opens the editor and waits until the preview shows the design: the one given,
 * or an unedited one.
 */
export async function openEditor(
  page: Page,
  design?: DesignSystem
): Promise<Editor> {
  await page.goto(design ? `/editor#${payloadOf(design)}` : "/editor")
  return waitForEditor(page)
}

/** Waits until an editor that is opening shows the design in its preview. */
export async function waitForEditor(page: Page): Promise<Editor> {
  const preview = page.frameLocator(`iframe[title="Preview"]`)
  // Base UI puts a hidden field after the trigger of a select.
  const sample = (name: string) =>
    preview.locator(`[data-sample="${name}"] > :first-child`)
  await expect(sample("button/default/default")).toBeVisible({
    timeout: FIRST_LOAD,
  })
  const select = (item: string) => navItem(page, item).click()
  return {
    preview,
    sample,
    select,
    selectPart: async (component, part) => {
      await select(component)
      await page.getByRole("combobox", { name: "Part" }).click()
      await page
        .getByRole("option", { name: new RegExp(`^${part}( changed)?$`) })
        .click()
      // It fades out, and a test that opens another list could find its options.
      await expect(page.getByRole("option")).toHaveCount(0)
    },
    setColorScheme: async (scheme) => {
      const isDark = scheme === "dark"
      await page
        .getByRole("group", { name: "Colours of the preview" })
        .getByRole("button", { name: isDark ? "Dark" : "Light" })
        .click()
      await expect(preview.locator("html")).toHaveClass(isDark ? "dark" : "")
    },
  }
}

/** Opens the editor and selects what to edit, such as "Radius and spacing". */
export async function openEditorAt(
  page: Page,
  item: string,
  design?: DesignSystem
): Promise<Editor> {
  const editor = await openEditor(page, design)
  await editor.select(item)
  return editor
}

/**
 * Closes an open list with Escape. A list shows its options a moment before it
 * listens to keys, so this waits until one of them has the focus.
 */
export async function closeList(page: Page): Promise<void> {
  const options = page.getByRole("option")
  await expect(options.and(page.locator(":focus"))).toHaveCount(1)
  await page.keyboard.press("Escape")
  await expect(options).toHaveCount(0)
}

/** A field in the panel on the right, such as "Height in pixels". */
export function panelField(page: Page, name: string): Locator {
  return page.locator("#inspector").getByRole("textbox", { name, exact: true })
}

/** Opens the field for the classes that no control shows, if it is closed. */
export async function openOtherClasses(page: Page): Promise<Locator> {
  const toggle = page.getByRole("button", { name: /^Other classes/ })
  if ((await toggle.getAttribute("aria-expanded")) === "false") {
    await toggle.click()
    // Playwright's `fill` can leave the cursor at the start of a field that is
    // still sliding open. Typing and pasting do not.
    await waitForAnimations(page.locator("html"))
  }
  return panelField(page, "Other classes")
}

/** Pastes text over what is in a field. The test needs the clipboard permissions. */
export async function paste(field: Locator, text: string): Promise<void> {
  await field.evaluate(
    (_, copied) => navigator.clipboard.writeText(copied),
    text
  )
  await field.selectText()
  await field.press("ControlOrMeta+v")
}

/** An item on the left. Its name ends with "changed" when it has a dot. */
export function navItem(page: Page, label: string): Locator {
  return page
    .getByRole("navigation")
    .getByRole("button", { name: new RegExp(`^${label}( changed)?$`) })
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
