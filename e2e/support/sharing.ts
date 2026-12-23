import type { Locator, Page } from "@playwright/test"
import { deflateSync, strToU8 } from "fflate"
import { toBase64Url } from "@/domain/link/base64url"

/** Opens the dialog with the link to the design. */
export async function openShare(page: Page): Promise<Locator> {
  await page.getByRole("button", { name: "Share" }).click()
  return page.getByRole("dialog", { name: "Share" })
}

/** The link that the Share button gives. Closes the dialog again. */
export async function linkTo(page: Page): Promise<string> {
  const dialog = await openShare(page)
  const link = await dialog.getByRole("textbox", { name: "Link" }).inputValue()
  await page.keyboard.press("Escape")
  return link
}

/** Shown while a design from a link is not saved. */
export function sharedBanner(page: Page): Locator {
  return page.getByText("You’re viewing a shared design.")
}

/** The payload of a link that the app would never make. */
export function payloadOfText(text: string): string {
  return toBase64Url(deflateSync(strToU8(text)))
}

/**
 * Changes only the part of the address after the `#`, as someone does who types
 * there. The browser does not load the page for that.
 */
export async function typeHash(page: Page, hash: string) {
  await page.evaluate((text) => {
    window.location.hash = text
  }, hash)
}
