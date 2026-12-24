import type { Locator, Page } from "@playwright/test"
import { DESIGN_FILE_NAME, writeDesignFile } from "@/domain/design-file"
import type { DesignSystem } from "@/domain/design-schema"

interface ChosenFile {
  readonly name: string
  readonly mimeType: string
  readonly buffer: Buffer
}

export function fileCalled(name: string, content: string | Buffer): ChosenFile {
  return { name, mimeType: "", buffer: Buffer.from(content) }
}

/** The file that the zip of a design has. */
export function designFile(design: DesignSystem): ChosenFile {
  return fileCalled(DESIGN_FILE_NAME, writeDesignFile(design))
}

/**
 * Chooses a file in the window of the browser that `open` brings up.
 */
export async function chooseFile(
  page: Page,
  file: ChosenFile,
  open: () => Promise<unknown>
) {
  const chooser = page.waitForEvent("filechooser")
  await open()
  await (await chooser).setFiles(file)
}

/** The button on the home page. */
export function openFileButton(page: Page): Locator {
  return page.getByRole("button", { name: "Open a file…" })
}

/** Says why a file cannot be opened. */
export function fileProblem(page: Page): Locator {
  return page.getByRole("alertdialog", { name: "cannot be opened" })
}
