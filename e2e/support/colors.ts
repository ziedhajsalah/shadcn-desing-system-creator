import type { Locator, Page } from "@playwright/test"
import { COLOR_GROUPS } from "@/editor/theme/colors/color-groups"

export interface ColorControls {
  readonly text: Locator
  /** Opens the picker. */
  readonly swatch: Locator
  /** Only there when the colour has changed. */
  readonly reset: Locator
}

/** The controls of a theme colour, such as "Main colour". */
export function colorControls(page: Page, label: string): ColorControls {
  return {
    text: page.getByRole("textbox", { name: label, exact: true }),
    swatch: page.getByRole("button", {
      name: `${label}: open the colour picker`,
      exact: true,
    }),
    reset: page.getByRole("button", { name: `Reset ${label}`, exact: true }),
  }
}

/** The names are "Lightness", "Chroma", "Hue" and "Opacity". */
export function channel(page: Page, name: string): Locator {
  return page.getByRole("slider", { name })
}

/** Opens every group of colours that is closed. */
export async function openAllColors(page: Page): Promise<void> {
  for (const { label } of COLOR_GROUPS) {
    const group = page.getByRole("button", { name: new RegExp(`^${label}`) })
    if ((await group.getAttribute("aria-expanded")) === "false") {
      await group.click()
    }
  }
}

/**
 * Presses the mouse button on the thumb of a channel, which is at a position
 * from 0 to 1. Returns a function that drags it to another position. The picker
 * has to be open.
 */
export async function grabChannel(
  page: Page,
  name: string,
  position: number
): Promise<(position: number) => Promise<void>> {
  // While the picker opens, it still moves.
  await page
    .getByRole("dialog")
    .evaluate((picker) =>
      Promise.all(picker.getAnimations().map(({ finished }) => finished))
    )
  const box = await page
    .getByRole("group", { name })
    .locator("[data-slot=slider-track]")
    .boundingBox()
  if (!box) throw new Error(`${name} is not visible.`)

  const thumb = 12
  const y = box.y + box.height / 2
  const xOf = (at: number) => box.x + thumb / 2 + (box.width - thumb) * at
  await page.mouse.move(xOf(position), y)
  await page.mouse.down()
  return (next) => page.mouse.move(xOf(next), y, { steps: 15 })
}
