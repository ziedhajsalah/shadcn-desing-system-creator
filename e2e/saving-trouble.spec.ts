import { expect, test } from "@playwright/test"
import type { BrowserContext, Page } from "@playwright/test"
import { openEditor } from "./support/editor"
import {
  chooseInMenu,
  designCalled,
  designMenu,
  openAddress,
  recordOf,
  reload,
  stopTimers,
  storeDesigns,
  storedNames,
  storedTexts,
} from "./support/saved-designs"

const acme = designCalled("Acme")
const bolt = designCalled("Bolt")

function controlsOf(page: Page) {
  return {
    radius: page.getByRole("textbox", { name: "Radius" }),
    slider: page.getByRole("slider", { name: "Radius" }),
    notice: page.getByRole("paragraph").filter({ hasText: "Not saved." }),
  }
}

test.describe("a design that cannot be read", () => {
  for (const [kind, text, name, message] of [
    ["is damaged", "{", "This design", "is damaged"],
    [
      "has a damaged part",
      recordOf({ ...acme, rules: 1 }),
      "“Acme”",
      `"rules" is missing or has the wrong type.`,
    ],
    [
      "is from a newer app",
      recordOf({ ...acme, schemaVersion: 2 }),
      "“Acme”",
      "A newer version of this app saved this design.",
    ],
  ] as const) {
    test(`and ${kind} is reported, and never changed`, async ({ page }) => {
      await storeDesigns(page, { acme: text, bolt })
      await openAddress(page, "/editor?design=acme")

      await expect(
        page.getByRole("heading", { name: "cannot be opened" })
      ).toContainText(name === "This design" ? "“Damaged design”" : name)
      await expect(page.getByRole("main")).toContainText(message)
      await page.getByRole("link", { name: "Bolt" }).click()
      await controlsOf(page).slider.press("ArrowRight")
      await expect(page.getByText("Saved", { exact: true })).toBeVisible()

      expect(await storedTexts(page)).toMatchObject({ acme: text })
      await chooseInMenu(page, /Cannot be opened/)
      await expect(page).toHaveURL(/design=acme$/)
    })
  }

  test("goes away only when someone deletes it", async ({ page }) => {
    await storeDesigns(page, { acme: "{", bolt })
    await openAddress(page, "/editor?design=acme")
    await page.getByRole("button", { name: "Delete this design…" }).click()
    await page.getByRole("button", { name: "Delete", exact: true }).click()

    await expect(designMenu(page)).toContainText("Bolt")
    expect(Object.keys(await storedTexts(page))).toEqual(["bolt"])
  })

  test("is reported on a page that fits a narrow window", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 700 })
    await storeDesigns(page, { acme: "{", bolt: designCalled("x".repeat(60)) })
    await openAddress(page, "/editor?design=acme")
    await expect(page.getByRole("link", { name: "xxx" })).toBeVisible()

    const width = await page.evaluate(
      () => document.documentElement.scrollWidth
    )
    expect(width).toBe(390)
  })

  test("is shown when it is the only one", async ({ page }) => {
    await storeDesigns(page, { acme: "{" })
    await openAddress(page, "/editor")
    await expect(
      page.getByRole("heading", { name: "cannot be opened" })
    ).toBeVisible()

    await page.getByRole("link", { name: "New design" }).click()
    await expect(designMenu(page)).toContainText("My design")
  })
})

for (const [address, message] of [
  ["/editor?design=nothing", "This design is not in this browser."],
  ["/editor?design=12", "This design is not in this browser."],
  ["/editor?style=x", `There is no style with the name "x".`],
  ["/editor#x", "This link is incomplete or damaged."],
] as const) {
  test(`${address} says what is wrong`, async ({ page }) => {
    await openAddress(page, address)

    await expect(page.getByRole("main")).toContainText(message)
    await expect(
      page.getByRole("button", { name: "Delete this design…" })
    ).toHaveCount(0)
  })
}

test("a full storage is reported, and closing the tab asks", async ({
  page,
}) => {
  await storeDesigns(page, { acme })
  await openAddress(page, "/editor")
  const { radius, slider, notice } = controlsOf(page)
  await expect(radius).toHaveValue("10")
  await fillStorage(page)

  await slider.press("ArrowRight")
  await expect(notice).toContainText("This browser has no more room")
  expect(await storedNames(page)).toEqual(["Acme"])

  const asked = page.waitForEvent("dialog")
  const closing = page.close({ runBeforeUnload: true })
  const dialog = await asked
  expect(dialog.type()).toBe("beforeunload")
  await dialog.dismiss()
  await closing

  await page.evaluate(() => localStorage.removeItem("filler"))
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(notice).toHaveCount(0)
  await reload(page)
  await expect(radius).toHaveValue("11")
})

test("in a narrow window the problem shows next to the controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 500 })
  await storeDesigns(page, { acme })
  await openAddress(page, "/editor")
  await fillStorage(page)
  const { radius, slider, notice } = controlsOf(page)

  await slider.press("ArrowRight")

  await expect(notice).toBeInViewport()
  await expect(radius).toBeInViewport()

  // Further down, the title of the panel sticks to the same place.
  await radius.evaluate((element) => element.scrollIntoView())
  const isOnTop = await notice.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    const top = document.elementFromPoint(x + width / 2, y + height / 2)
    return element.contains(top)
  })
  expect(isOnTop).toBe(true)
})

test("an edit is saved when someone returns after making room", async ({
  page,
}) => {
  await storeDesigns(page, { acme })
  await openAddress(page, "/editor")
  const { radius, slider, notice } = controlsOf(page)
  await fillStorage(page)
  await slider.press("ArrowRight")
  await expect(notice).toBeVisible()

  await page.evaluate(() => localStorage.removeItem("filler"))
  await returnTo(page)

  await expect(notice).toHaveCount(0)
  await reload(page)
  await expect(radius).toHaveValue("11")
})

test("a tab that closes before the problem shows asks too", async ({
  page,
}) => {
  await storeDesigns(page, { acme })
  await openAddress(page, "/editor")
  const { radius, slider } = controlsOf(page)
  await expect(radius).toHaveValue("10")
  await fillStorage(page)
  await stopTimers(page)
  await slider.press("ArrowRight")

  const asked = page.waitForEvent("dialog")
  void page.close({ runBeforeUnload: true })
  const dialog = await asked
  await dialog.accept()
})

test("going to another design asks when this one is not saved", async ({
  page,
}) => {
  await storeDesigns(page, { acme, bolt })
  await openAddress(page, "/editor?design=acme")
  const { radius, slider } = controlsOf(page)
  await expect(radius).toHaveValue("10")
  await fillStorage(page)
  await slider.press("ArrowRight")

  await chooseInMenu(page, /Bolt/)
  const dialog = page.getByRole("alertdialog", {
    name: "Leave without saving?",
  })
  await expect(dialog).toContainText("This browser has no more room")
  await page.keyboard.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(radius).toHaveValue("11")
  await expect(page).toHaveURL(/design=acme$/)

  await chooseInMenu(page, /Bolt/)
  await dialog.getByRole("button", { name: "Leave" }).click()
  await expect(designMenu(page)).toContainText("Bolt")
})

test("without storage the editor works, and says so at once", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Access is denied.", "SecurityError")
      },
    })
  })
  const { sample } = await openEditor(page)
  const { slider, notice } = controlsOf(page)
  await expect(notice).toContainText(
    "This browser does not let the app save designs."
  )

  await slider.press("Home")
  await expect(sample("button/default/default")).toHaveCSS(
    "border-radius",
    "0px"
  )
  await expect(notice).toBeVisible()
  const asked = page.waitForEvent("dialog")
  void page.close({ runBeforeUnload: true })
  await (await asked).accept()
})

test.describe("two tabs with the same design", () => {
  // They open the editor two or three times.
  test.slow()

  /** The radius is 11 in the storage and in `other`, and 9 in `page`. */
  async function editInBoth(page: Page, context: BrowserContext) {
    await storeDesigns(page, { acme })
    await openAddress(page, "/editor?design=acme")
    const other = await context.newPage()
    await openAddress(other, "/editor?design=acme")
    await expect(controlsOf(page).radius).toHaveValue("10")
    await controlsOf(other).slider.press("ArrowRight")
    await expect(other.getByText("Saved", { exact: true })).toBeVisible()

    await controlsOf(page).slider.press("ArrowLeft")
    await expect(controlsOf(page).notice).toContainText(
      "This design has other changes that are not here"
    )
    return other
  }

  test("can keep both versions", async ({ page, context }) => {
    const other = await editInBoth(page, context)
    const { radius } = controlsOf(page)

    await page.getByRole("button", { name: "Save as a copy" }).click()
    await expect(designMenu(page)).toContainText("Acme copy")
    await expect(radius).toHaveValue("9")
    await expect(controlsOf(page).notice).toHaveCount(0)

    await reload(other)
    await expect(controlsOf(other).radius).toHaveValue("11")
    expect(await storedNames(page)).toEqual(["Acme", "Acme copy"])
  })

  test("can go on with the other version, and take that back", async ({
    page,
    context,
  }) => {
    await editInBoth(page, context)
    const { radius, notice } = controlsOf(page)

    await page.getByRole("button", { name: "Use the other version" }).click()
    await expect(radius).toHaveValue("11")
    await expect(notice).toHaveCount(0)

    await page.getByRole("button", { name: "Undo" }).click()
    await expect(radius).toHaveValue("9")
    await expect(page.getByText("Saved", { exact: true })).toBeVisible()
    await reload(page)
    await expect(radius).toHaveValue("9")
  })

  test("show the newest version when someone returns", async ({
    page,
    context,
  }) => {
    await storeDesigns(page, { acme })
    await openAddress(page, "/editor?design=acme")
    const { radius } = controlsOf(page)
    await expect(radius).toHaveValue("10")
    const other = await context.newPage()
    await openAddress(other, "/editor?design=acme")
    await controlsOf(other).slider.press("ArrowRight")
    await expect(other.getByText("Saved", { exact: true })).toBeVisible()
    await expect(radius).toHaveValue("10")

    await returnTo(page)

    await expect(radius).toHaveValue("11")
  })

  test("do not bring back a deleted design", async ({ page, context }) => {
    await storeDesigns(page, { acme, bolt })
    await openAddress(page, "/editor?design=acme")
    await expect(controlsOf(page).radius).toHaveValue("10")
    const other = await context.newPage()
    await openAddress(other, "/editor?design=acme")
    await chooseInMenu(other, "Delete this design…")
    await other.getByRole("button", { name: "Delete", exact: true }).click()
    await expect(designMenu(other)).toContainText("Bolt")

    await controlsOf(page).slider.press("ArrowRight")
    await expect(controlsOf(page).notice).toContainText(
      "This design was deleted"
    )
    expect(await storedNames(page)).toEqual(["Bolt"])

    await page.getByRole("button", { name: "Save as a copy" }).click()
    await expect(designMenu(page)).toContainText("Acme copy")
    await expect(controlsOf(page).radius).toHaveValue("11")
  })
})

/**
 * What a tab hears when someone comes back to it. The browser of the tests gives
 * every page the focus all the time, so it never says this itself.
 */
async function returnTo(page: Page) {
  await page.evaluate(() => window.dispatchEvent(new Event("focus")))
}

/** Leaves too little room for even one more design. */
async function fillStorage(page: Page) {
  await page.evaluate(() => {
    let filler = "x"
    for (let size = 2 ** 22; size >= 1; size /= 2) {
      try {
        localStorage.setItem("filler", filler + "x".repeat(size))
        filler += "x".repeat(size)
      } catch {
        // Too much. Try half of that.
      }
    }
  })
}
