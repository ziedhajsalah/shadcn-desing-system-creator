import type { Locator, Page } from "@playwright/test"

/** Opens the export dialog, with the tab of one output. */
export async function openExport(
  page: Page,
  tab = "Install command"
): Promise<Locator> {
  await page.getByRole("button", { name: "Export" }).click()
  const dialog = page.getByRole("dialog", { name: "Export" })
  await dialog.getByRole("tab", { name: tab }).click()
  return dialog
}

/**
 * Presses one of the dialog's copy buttons, and returns what it copied. The
 * browser has to allow it: `context.grantPermissions`.
 */
export async function copyFrom(
  dialog: Locator,
  button: string
): Promise<string> {
  await dialog.getByRole("button", { name: button }).click()
  return dialog.page().evaluate(() => navigator.clipboard.readText())
}
