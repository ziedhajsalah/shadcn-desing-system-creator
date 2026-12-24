import { expect } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"
import { navItem } from "./editor"

/** More than the longest way through the editor, without the preview. */
const MAX_PRESSES = 120

/**
 * Presses a key until an element has the focus. A test that goes on like this does
 * not depend on what else is on the way.
 */
export async function pressUntilFocused(
  page: Page,
  target: Locator,
  key: "Tab" | "Shift+Tab" | "ArrowDown" | "ArrowRight" = "Tab"
): Promise<void> {
  const focused = target.and(page.locator(":focus"))
  for (let presses = 0; presses < MAX_PRESSES; presses++) {
    if ((await focused.count()) > 0) return
    await page.keyboard.press(key)
  }
  await expect(target).toBeFocused()
}

/** Goes to an element with the Tab key, and presses Enter. */
export async function enter(
  page: Page,
  target: Locator,
  key?: "Tab" | "Shift+Tab"
): Promise<void> {
  await pressUntilFocused(page, target, key)
  await page.keyboard.press("Enter")
}

/** Chooses in the list or menu that is opening. */
export async function chooseWithArrows(
  page: Page,
  role: "option" | "menuitem",
  name: string | RegExp
): Promise<void> {
  // It shows a moment before it listens to keys.
  await expect(
    page.getByRole(role).and(page.locator(":focus"))
  ).not.toHaveCount(0)
  await pressUntilFocused(page, page.getByRole(role, { name }), "ArrowDown")
  await page.keyboard.press("Enter")
  await expect(page.getByRole(role)).toHaveCount(0)
}

/** Selects an item on the left, and goes on to its controls. */
export async function goToControlsOf(
  page: Page,
  item: string,
  key?: "Tab" | "Shift+Tab"
): Promise<void> {
  await enter(page, navItem(page, item), key)
  await enter(page, page.getByRole("button", { name: "Go to the controls" }))
  await expect(page.locator("#inspector")).toBeFocused()
}

/** Whether the keys go to the page inside the preview. */
export async function previewHasFocus(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.activeElement instanceof HTMLIFrameElement
  )
}
