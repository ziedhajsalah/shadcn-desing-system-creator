import type { Page } from "@playwright/test"

/** Something that is still opening moves, and has less contrast than later. */
export async function waitForAnimations(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map(({ finished }) => finished))
  )
}
