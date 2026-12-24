import { readFileSync } from "node:fs"
import type { Locator, Page } from "@playwright/test"
import { strFromU8, unzipSync } from "fflate"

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

/** Presses "Download zip". Gives the text of each file in it, by its path. */
export async function downloadZip(dialog: Locator): Promise<{
  readonly fileName: string
  readonly files: Readonly<Record<string, string>>
}> {
  const started = dialog.page().waitForEvent("download")
  await dialog.getByRole("button", { name: "Download zip" }).click()
  const download = await started
  const files = unzipSync(readFileSync(await download.path()))
  return {
    fileName: download.suggestedFilename(),
    files: Object.fromEntries(
      Object.entries(files).map(([path, bytes]) => [path, strFromU8(bytes)])
    ),
  }
}
