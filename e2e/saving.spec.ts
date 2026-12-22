import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { openEditor, payloadOf } from "./support/editor"
import {
  changeRadius,
  chooseInMenu,
  designCalled,
  designMenu,
  expectRadius,
  openAddress,
  reload,
  renameTo,
  showRadius,
  stopTimers,
  storeDesigns,
  storedNames,
  storedTexts,
} from "./support/saved-designs"

function controlsOf(page: Page) {
  return {
    saved: page.getByText("Saved", { exact: true }),
  }
}

/** The address of a stored design, with nothing else in it. */
const STORED = /\/editor\?design=[a-z]{16}$/

test.describe("the latest edits are there", () => {
  test("after a reload, and in another tab", async ({ page, context }) => {
    await openEditor(page)
    const { saved } = controlsOf(page)
    await changeRadius(page, "ArrowRight")
    await expect(saved).toBeVisible()
    await expect(page).toHaveURL(STORED)

    await reload(page)
    await expectRadius(page, "11")
    await expect(page).toHaveURL(STORED)

    const other = await context.newPage()
    await openAddress(other, page.url())
    await expectRadius(other, "11")
  })

  for (const address of ["/editor", "/editor?style=nova"]) {
    test(`when ${address} reloads right after an edit`, async ({ page }) => {
      await openEditor(page)
      await openAddress(page, address)
      await stopTimers(page)
      await changeRadius(page, "ArrowRight")
      await expectRadius(page, "11")
      expect(await storedTexts(page)).toEqual({})

      await reload(page)

      await expectRadius(page, "11")
      await expect(page).toHaveURL(STORED)
    })
  }

  test("when the tab closes right after an edit", async ({ page, context }) => {
    await openEditor(page)
    await stopTimers(page)
    await changeRadius(page, "ArrowRight")
    expect(await storedTexts(page)).toEqual({})

    const closed = page.waitForEvent("close")
    await page.close({ runBeforeUnload: true })
    await closed

    const next = await context.newPage()
    await openAddress(next, "/editor")
    await expectRadius(next, "11")
  })

  test("when someone goes back right after an edit", async ({ page }) => {
    await storeDesigns(page, {
      acme: designCalled("Acme"),
      bolt: designCalled("Bolt"),
    })
    await openAddress(page, "/editor?design=acme")
    await chooseInMenu(page, /Bolt/)
    await expect(designMenu(page)).toContainText("Bolt")
    const before = await storedTexts(page)
    await stopTimers(page)
    await changeRadius(page, "ArrowRight")
    expect(await storedTexts(page)).toEqual(before)

    await page.goBack()
    await expect(designMenu(page)).toContainText("Acme")
    await page.goForward()

    await expect(designMenu(page)).toContainText("Bolt")
    await expectRadius(page, "11")
  })
})

test("looking around leaves nothing behind", async ({ page }) => {
  const { select } = await openEditor(page)
  await select("Button")
  await designMenu(page).click()
  await expect(
    page.getByRole("menuitem", { name: "Delete this design…" })
  ).toBeDisabled()
  await page.getByRole("menuitem", { name: "New design" }).click()
  await openAddress(page, "/editor")
  await expect(designMenu(page)).toContainText("My design")

  expect(await storedTexts(page)).toEqual({})
})

test("a drag does not save at each step", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = new Proxy(Storage.prototype.setItem, {
      apply(setItem, storage, args) {
        performance.mark("save")
        return Reflect.apply(setItem, storage, args)
      },
    })
  })
  await openEditor(page)
  const { saved } = controlsOf(page)
  const { slider } = await showRadius(page)
  const box = await slider.locator("..").boundingBox()
  if (!box) throw new Error("The slider is not visible.")
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  const start = Date.now()

  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 90, y, { steps: 60 })
  await page.mouse.up()
  await expectRadius(page, "20")
  await expect(saved).toBeVisible()

  const periods = Math.ceil((Date.now() - start) / 500)
  const saves = await page.evaluate(
    () => performance.getEntriesByName("save").length
  )
  expect(saves).toBeGreaterThan(0)
  expect(saves).toBeLessThanOrEqual(periods)
})

test("the first save does not move the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 })
  await openEditor(page)
  const { saved } = controlsOf(page)
  await changeRadius(page, "ArrowRight")
  const top = await page.evaluate(() => window.scrollY)
  expect(top).toBeGreaterThan(100)

  await expect(page).toHaveURL(STORED)
  await expect(saved).toBeAttached()

  expect(await page.evaluate(() => window.scrollY)).toBe(top)
})

test("designs can be made, renamed, opened and deleted", async ({ page }) => {
  await openEditor(page)
  await changeRadius(page, "ArrowRight")
  await renameTo(page, "  Acme   UI ")
  await expect(designMenu(page)).toHaveText("Design:Acme UI")
  await expect(designMenu(page)).toBeFocused()

  await chooseInMenu(page, "New design")
  await expect(designMenu(page)).toContainText("My design")
  await expectRadius(page, "10")
  await changeRadius(page, "ArrowLeft")
  await chooseInMenu(page, "New design")
  await expect(designMenu(page)).toContainText("My design 2")
  await changeRadius(page, "Home")

  await designMenu(page).click()
  const items = page.getByRole("group", { name: "Saved designs" })
  await expect(items.getByRole("menuitem")).toHaveText([
    /^My design 2/,
    /^My design/,
    /^Acme UI/,
  ])
  await expect(items.locator("[aria-current=page]")).toHaveText(/^My design 2/)
  await items.getByRole("menuitem", { name: "Acme UI" }).click()
  await expect(designMenu(page)).toContainText("Acme UI")
  await expectRadius(page, "11")

  await chooseInMenu(page, "Delete this design…")
  const dialog = page.getByRole("alertdialog", { name: "Delete “Acme UI”?" })
  await dialog.getByRole("button", { name: "Cancel" }).click()
  await expect(designMenu(page)).toBeFocused()
  expect(await storedNames(page)).toContain("Acme UI")

  await chooseInMenu(page, "Delete this design…")
  await dialog.getByRole("button", { name: "Delete" }).click()

  // The one that was edited last.
  await expect(designMenu(page)).toContainText("My design 2")
  await expectRadius(page, "0")
  await reload(page)
  await expectRadius(page, "0")
  expect(await storedNames(page)).toEqual(["My design", "My design 2"])
})

test("back and forward go through the designs", async ({ page }) => {
  await storeDesigns(page, {
    acme: designCalled("Acme"),
    bolt: designCalled("Bolt"),
  })
  await openAddress(page, "/editor")
  await expect(page).toHaveURL(/design=acme$/)
  await expect(page).toHaveTitle(/^Acme – /)
  await changeRadius(page, "ArrowRight")

  await chooseInMenu(page, /Bolt/)
  await expect(page).toHaveURL(/design=bolt$/)
  await expect(page).toHaveTitle(/^Bolt – /)
  await changeRadius(page, "ArrowLeft")

  await page.goBack()
  await expect(page).toHaveTitle(/^Acme – /)
  await expectRadius(page, "11")
  await page.goForward()
  await expect(page).toHaveTitle(/^Bolt – /)
  await expectRadius(page, "9")

  await page.goBack()
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  await expect(page).toHaveTitle("shadcn design system creator")
})

test("a rename can be undone, and is saved", async ({ page }) => {
  await storeDesigns(page, { acme: designCalled("Acme") })
  await openAddress(page, "/editor?design=acme")

  await renameTo(page, "Bolt")
  await expect(designMenu(page)).toContainText("Bolt")
  await expect.poll(() => storedNames(page)).toEqual(["Bolt"])
  // Until the dialog is gone, the keys belong to its text field.
  await expect(designMenu(page)).toBeFocused()
  await page.keyboard.press("Control+z")

  await expect(designMenu(page)).toContainText("Acme")
  await expect.poll(() => storedNames(page)).toEqual(["Acme"])
})

test("a name that is not possible is explained", async ({ page }) => {
  await openEditor(page)
  await renameTo(page, "x".repeat(61))
  const name = page.getByRole("textbox", { name: "Name" })

  await expect(name).toHaveAttribute("aria-invalid", "true")
  await expect(name).toHaveAccessibleDescription(
    "A name can have 60 characters. This one has 61."
  )
  await name.fill(" ")
  await expect(name).toHaveAccessibleDescription("Enter a name.")
  await name.fill("Acme 🎨")
  await expect(name).toHaveAccessibleDescription(/cannot have 🎨 in it/)

  await name.fill("Acme")
  await expect(name).toHaveAttribute("aria-invalid", "false")
  await page.getByRole("button", { name: "Rename" }).click()
  await expect(designMenu(page)).toContainText("Acme")
})

test("the menu works with only a keyboard", async ({ page }) => {
  await storeDesigns(page, {
    acme: designCalled("Acme"),
    bolt: designCalled("Bolt"),
  })
  await openAddress(page, "/editor?design=acme")
  await designMenu(page).press("Enter")
  await expect(page.getByRole("menuitem", { name: "Rename…" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("textbox", { name: "Name" })).toBeFocused()
  // The name is selected, so typing replaces it.
  await page.keyboard.type("Acme 2")
  await page.keyboard.press("Enter")
  await expect(designMenu(page)).toContainText("Acme 2")
  await expect(designMenu(page)).toBeFocused()

  await page.keyboard.press("ArrowDown")
  await page.keyboard.type("bo")
  await expect(page.getByRole("menuitem", { name: /Bolt/ })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(designMenu(page)).toContainText("Bolt")
})

test("an edit of a design from a link is saved as a new one", async ({
  page,
}) => {
  const acme = designCalled("Acme")
  await storeDesigns(page, { acme })
  const before = await storedTexts(page)
  await openAddress(
    page,
    `/editor#${payloadOf({
      ...acme,
      tokens: { ...acme.tokens, shared: { radius: "1rem" } },
    })}`
  )
  await expectRadius(page, "16")
  expect(await storedTexts(page)).toEqual(before)
  // Without an edit, the address still has the link's design.
  await reload(page)
  await expectRadius(page, "16")

  await changeRadius(page, "ArrowRight")
  await expect(page).toHaveURL(STORED)

  expect(await storedTexts(page)).toMatchObject(before)
  expect(await storedNames(page)).toEqual(["Acme", "Acme"])
  await reload(page)
  await expectRadius(page, "17")
})
