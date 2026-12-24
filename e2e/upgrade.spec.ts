import { expect, test } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { GONE_FONT } from "@/catalog/test-version/create-test-catalog"
import { TEST_VERSION } from "@/catalog/test-version/version"
import { setRule, setSharedToken } from "@/domain/edit-design"
import { openEditor, payloadOf, waitForEditor } from "./support/editor"
import type { Editor } from "./support/editor"
import { olderDesign } from "./support/older-version"
import {
  changeRadius,
  chooseInMenu,
  designCalled,
  designMenu,
  openAddress,
  reload,
  storeDesigns,
  storedTexts,
} from "./support/saved-designs"
import { linkTo, sharedBanner } from "./support/sharing"

/** With a change to something that is also different in the newest version. */
const older = olderDesign(
  "Old shop",
  setSharedToken("font-sans", GONE_FONT.value),
  setRule("cn-button-size-default", "h-12 gap-1.5 px-4 underline"),
  setRule("cn-input", "h-10 rounded-none border px-2")
)

/** The line that offers the newest version. */
function offer(page: Page): Locator {
  return page.getByRole("region", { name: "Newer version" })
}

async function openUpgrade(page: Page): Promise<Locator> {
  await offer(page).getByRole("button", { name: "See what changes" }).click()
  return page.getByRole("dialog", { name: "Upgrade to the newest shadcn" })
}

async function upgrade(page: Page) {
  const dialog = await openUpgrade(page)
  await dialog.getByRole("button", { name: "Upgrade" }).click()
  await expect(dialog).toHaveCount(0)
}

interface Look {
  readonly height: string
  readonly paddingLeft: string
  readonly radius: string
}

/** Of a default button and the theme, in each version. */
const OLD_LOOK: Look = { height: "40px", paddingLeft: "16px", radius: "0.5rem" }
const NEW_LOOK: Look = {
  height: "32px",
  paddingLeft: "10px",
  radius: "0.625rem",
}

async function expectLook({ preview, sample }: Editor, look: Look) {
  const button = sample("button/default/default")
  await expect(button).toHaveCSS("height", look.height)
  await expect(button).toHaveCSS("padding-left", look.paddingLeft)
  await expect(preview.locator("html")).toHaveCSS("--radius", look.radius)
}

/** Shows whose components the preview has: the old badge is another element. */
async function expectBadge({ select, sample }: Editor, tag: "STRONG" | "SPAN") {
  await select("Badge")
  const badge = sample("badge/default/default")
  await expect(badge).toBeVisible()
  expect(await badge.evaluate((element) => element.tagName)).toBe(tag)
}

async function storedVersion(page: Page, id: string): Promise<string> {
  const text = (await storedTexts(page))[id] ?? "{}"
  return JSON.parse(text).design?.catalogVersion
}

test("two versions work side by side", async ({ page, context }) => {
  const oldEditor = await openEditor(page, olderDesign("Old shop"))
  const newPage = await context.newPage()
  const newEditor = await openEditor(newPage, designCalled("New shop"))

  await expectLook(oldEditor, OLD_LOOK)
  await expectLook(newEditor, NEW_LOOK)
  await expect(offer(page)).toBeVisible()
  await expect(offer(newPage)).toHaveCount(0)

  await expectBadge(oldEditor, "STRONG")
  await expectBadge(newEditor, "SPAN")
  // Each has the variants of its own version.
  await expect(oldEditor.sample("badge/plain/default")).toBeVisible()
  await expect(oldEditor.sample("badge/ghost/default")).toHaveCount(0)
  await expect(newEditor.sample("badge/ghost/default")).toBeVisible()
  await expect(newEditor.sample("badge/plain/default")).toHaveCount(0)
})

test("a design of an older version stays in it", async ({ page }) => {
  const editor = await openEditor(page, older)
  await changeRadius(page, "ArrowRight")
  await expect(sharedBanner(page)).toHaveCount(0)
  const [id = ""] = Object.keys(await storedTexts(page))
  expect(await storedVersion(page, id)).toBe(TEST_VERSION)

  const link = await linkTo(page)
  await page.goto("/")
  await openAddress(page, link)
  await waitForEditor(page)
  await expect(offer(page)).toBeVisible()
  await expect(editor.sample("button/default/default")).toHaveCSS(
    "padding-left",
    "16px"
  )

  // A design that starts now has the newest files.
  await openAddress(page, "/editor?style=nova")
  await expectLook(await waitForEditor(page), NEW_LOOK)
  await expect(offer(page)).toHaveCount(0)
})

test("an upgrade says what changes, and is one step", async ({ page }) => {
  const editor = await openEditor(page, older)
  await expectLook(editor, { ...OLD_LOOK, height: "48px" })

  const dialog = await openUpgrade(page)
  const changes = dialog.getByRole("group", { name: "What changes" })
  const change = (name: string) =>
    changes.getByRole("listitem").filter({
      has: page.getByRole("heading", { name, exact: true }),
    })
  await expect(change("Radius")).toHaveText(/Removed: 8px.*Added: 10px/)
  await expect(change("Body font")).toHaveText(
    /does not have what you chose.*Removed: Lora Georgia.*Added: Geist/
  )
  await expect(change("Main colour in light")).toHaveText(
    /Removed: oklch\(0\.488 0\.243 264\.376\).*Added: oklch\(0\.205 0 0\)/
  )
  // The person's own height is no change.
  await expect(change("Button, Size default")).toHaveText(
    /both changed this.*Removed: px-4.*Added: px-2\.5$/
  )
  await expect(change("Card, Base")).toHaveText(
    /Removed: rounded-md.*Added: rounded-xl/
  )
  await expect(change("Badge")).toHaveText(/changed the code/)
  await expect(change("Badge, Variant ghost")).toHaveText(/New in this version/)
  await expect(change("Badge, Variant plain")).toHaveText(
    /does not have this.*Removed: bg-muted text-foreground/
  )
  await expect(change("Input, Base")).toHaveCount(0)
  await expect(changes).toContainText("Your own changes stay: Button, Input.")
  // Nothing has happened yet.
  expect(await storedTexts(page)).toEqual({})
  await expect(sharedBanner(page)).toBeAttached()

  await dialog.getByRole("button", { name: "Upgrade" }).click()
  await expect(dialog).toHaveCount(0)
  await expect(designMenu(page)).toBeFocused()
  await expect(offer(page)).toHaveCount(0)
  const newLook = { ...NEW_LOOK, height: "48px" }
  await expectLook(editor, newLook)
  await expectBadge(editor, "SPAN")

  const undo = page.getByRole("button", { name: "Undo" })
  const redo = page.getByRole("button", { name: "Redo" })
  await undo.click()
  await expect(undo).toBeDisabled()
  await expect(offer(page)).toBeVisible()
  await expectBadge(editor, "STRONG")
  await editor.select("Button")
  await expectLook(editor, { ...OLD_LOOK, height: "48px" })

  await redo.click()
  await expect(offer(page)).toHaveCount(0)
  await expectLook(editor, newLook)
})

test("an upgrade of a shared design saves a copy of it", async ({ page }) => {
  await openEditor(page, older)
  await upgrade(page)
  await expect(sharedBanner(page)).toHaveCount(0)
  await expect(page.getByText("Saved", { exact: true })).toBeVisible()

  const [id = "", ...others] = Object.keys(await storedTexts(page))
  expect(others).toEqual([])
  expect(await storedVersion(page, id)).toBe(currentCatalog.version)
  await reload(page)
  await expectLook(await waitForEditor(page), { ...NEW_LOOK, height: "48px" })
})

test("undo saves the older version again", async ({ page }) => {
  await storeDesigns(page, { shop: older })
  await openAddress(page, "/editor?design=shop")
  await upgrade(page)
  await expect
    .poll(() => storedVersion(page, "shop"))
    .toBe(currentCatalog.version)

  await page.keyboard.press("ControlOrMeta+z")
  await expect.poll(() => storedVersion(page, "shop")).toBe(TEST_VERSION)
  await reload(page)
  await expect(offer(page)).toBeVisible()
})

test("the offer can be closed for one design", async ({ page }) => {
  await storeDesigns(page, { shop: older, garden: olderDesign("Garden") })
  await openAddress(page, "/editor?design=shop")
  await offer(page).getByRole("button", { name: "No, thanks" }).press("Enter")
  await expect(offer(page)).toHaveCount(0)
  await expect(designMenu(page)).toBeFocused()

  await reload(page)
  await expect(designMenu(page)).toBeVisible()
  await expect(offer(page)).toHaveCount(0)
  await openAddress(page, "/editor?design=garden")
  await expect(offer(page)).toBeVisible()

  // It is still possible, for someone who changes their mind.
  await openAddress(page, "/editor?design=shop")
  await chooseInMenu(page, "Upgrade…")
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Upgrade" })
    .click()
  await expect
    .poll(() => storedVersion(page, "shop"))
    .toBe(currentCatalog.version)
  await designMenu(page).click()
  await expect(page.getByRole("menuitem", { name: "Rename…" })).toBeVisible()
  await expect(page.getByRole("menuitem", { name: "Upgrade…" })).toHaveCount(0)
})

test("the upgrade works with only a keyboard", async ({ page }) => {
  await storeDesigns(page, { shop: older })
  // The changes are longer than the dialog.
  await page.setViewportSize({ width: 390, height: 600 })
  await openAddress(page, "/editor?design=shop")
  const show = offer(page).getByRole("button", { name: "See what changes" })
  await show.press("Enter")

  const changes = page.getByRole("group", { name: "What changes" })
  await expect(changes).toBeFocused()
  await page.keyboard.press("End")
  await expect(changes.getByText("Your own changes stay:")).toBeInViewport()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(show).toBeFocused()
  expect(await storedVersion(page, "shop")).toBe(TEST_VERSION)

  await show.press("Enter")
  await expect(changes).toBeFocused()
  await page.keyboard.press("Tab")
  await page.keyboard.press("Tab")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toHaveCount(0)
  await expect(designMenu(page)).toBeFocused()
  await expect
    .poll(() => storedVersion(page, "shop"))
    .toBe(currentCatalog.version)
})

test("the install has the files of the design's version", async ({
  request,
}) => {
  const filesOf = async (payload: string) => {
    const response = await request.get(`/r/${payload}`)
    expect(response.ok()).toBe(true)
    return JSON.stringify((await response.json()).files)
  }
  const oldFiles = await filesOf(payloadOf(olderDesign("Old shop")))
  expect(oldFiles).toContain(`defaultTagName: \\"strong\\"`)
  expect(oldFiles).toContain("plain: ")

  const newFiles = await filesOf(payloadOf(designCalled("New shop")))
  expect(newFiles).toContain(`defaultTagName: \\"span\\"`)
  expect(newFiles).not.toContain("plain: ")
})
