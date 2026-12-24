import { expect } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"

/** Chooses the state that the panel's controls are for, such as "Hover". */
export async function selectState(page: Page, state: string): Promise<void> {
  await choose(page.getByRole("combobox", { name: "State" }), state)
}

/** Chooses in the list of a control. `search` is for a list with a search field. */
export async function choose(
  control: Locator,
  option: string | RegExp,
  search?: string
): Promise<void> {
  await control.click()
  const page = control.page()
  if (search) await page.getByLabel("Find a colour").fill(search)
  await page
    .getByRole("option", { name: option, exact: typeof option === "string" })
    .click()
  await expect(page.getByRole("option")).toHaveCount(0)
}

/** Chooses the first colour that a search finds. */
export async function chooseColor(
  page: Page,
  property: string,
  search: string
): Promise<void> {
  await page
    .getByRole("combobox", { name: new RegExp(`^${property}`) })
    .first()
    .click()
  await page.getByLabel("Find a colour").fill(search)
  await expect(page.getByRole("option").first()).toBeVisible()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("option")).toHaveCount(0)
}
