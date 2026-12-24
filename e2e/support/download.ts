import { readFile } from "node:fs/promises"
import type { Locator } from "@playwright/test"

export interface DownloadedFile {
  readonly name: string
  readonly content: string
}

/** Presses a button that downloads a text file, and returns the file. */
export async function downloadFrom(button: Locator): Promise<DownloadedFile> {
  const download = button.page().waitForEvent("download")
  await button.click()
  const file = await download
  return {
    name: file.suggestedFilename(),
    content: await readFile(await file.path(), "utf8"),
  }
}
