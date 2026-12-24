import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { strToU8, zipSync } from "fflate"
import { currentCatalog } from "@/catalog"
import { DESIGN_FILE_NAME } from "@/domain/design-file"
import type { DesignSystem } from "@/domain/design-schema"
import { figmaTokens } from "@/domain/figma-tokens"
import { FIRST_LOAD } from "./support/editor"
import { downloadZip, openExport } from "./support/export"
import {
  chooseFile,
  designFile,
  fileCalled,
  fileProblem,
  openFileButton,
} from "./support/files"
import { waitForHydration } from "./support/hydration"
import {
  blockStorage,
  changeRadius,
  chooseInMenu,
  designCalled,
  designMenu,
  expectRadius,
  fillStorage,
  openAddress,
  stopTimers,
  storeDesigns,
  storedNames,
} from "./support/saved-designs"
import { sharedBanner } from "./support/sharing"

const unedited = designCalled("Acme")
const acme: DesignSystem = {
  ...unedited,
  tokens: { ...unedited.tokens, shared: { radius: "1rem" } },
}

async function openHome(page: Page) {
  await page.goto("/")
  await waitForHydration(openFileButton(page))
}

const fromHome = (page: Page, file: Parameters<typeof chooseFile>[1]) =>
  chooseFile(page, file, () => openFileButton(page).click())

const fromMenu = (page: Page, file: Parameters<typeof chooseFile>[1]) =>
  chooseFile(page, file, () => chooseInMenu(page, "Open a file…"))

async function expectDesign(page: Page, name: string, radius: string) {
  await expect(designMenu(page)).toHaveAccessibleName(`Design: ${name}`, {
    timeout: FIRST_LOAD,
  })
  await expectRadius(page, radius)
}

test("the file in a zip brings the design back, next to the one that changed since", async ({
  page,
}) => {
  await storeDesigns(page, { acme })
  await openAddress(page, "/editor?design=acme")
  const { files } = await downloadZip(await openExport(page, "Zip"))
  await page.keyboard.press("Escape")
  await changeRadius(page, "ArrowRight")
  await page.getByRole("link", { name: "Home" }).click()
  const file = fileCalled(DESIGN_FILE_NAME, files[DESIGN_FILE_NAME] ?? "")

  await fromHome(page, file)

  await expectDesign(page, "Acme 2", "16")
  // Without any edit.
  expect(await storedNames(page)).toEqual(["Acme", "Acme 2"])
  await expect(sharedBanner(page)).toHaveCount(0)
  await openAddress(page, "/editor?design=acme")
  await expectDesign(page, "Acme", "17")
})

test("the design menu opens a file too, with only the keyboard", async ({
  page,
}) => {
  await storeDesigns(page, { bolt: designCalled("Bolt") })
  await openAddress(page, "/editor?design=bolt")
  await expectRadius(page, "10")
  await changeRadius(page, "ArrowRight")
  // Only leaving the design can save the edit now.
  await stopTimers(page)

  await chooseFile(page, designFile(acme), async () => {
    await designMenu(page).press("Enter")
    const item = page.getByRole("menuitem", { name: "Open a file…" })
    await expect(item).toBeVisible()
    await page.keyboard.press("o")
    await expect(item).toBeFocused()
    await page.keyboard.press("Enter")
  })

  await expect(designMenu(page)).toHaveAccessibleName("Design: Acme")
  await expect(designMenu(page)).toBeFocused()
  await expectRadius(page, "16")
  await chooseInMenu(page, /Bolt/)
  await expectDesign(page, "Bolt", "11")
})

const [light] = figmaTokens(acme, currentCatalog).files

test.describe("a file that cannot be opened", () => {
  for (const [kind, file, message] of [
    [
      "a zip",
      fileCalled(
        "acme.zip",
        Buffer.from(zipSync({ [DESIGN_FILE_NAME]: strToU8("{}") }))
      ),
      "This is a zip. Unpack it, and open the file design-system.json from it.",
    ],
    [
      "the tokens for Figma",
      fileCalled("Light.tokens.json", light?.content ?? ""),
      "This file has the theme for Figma. Open the file design-system.json from the same zip.",
    ],
    [
      "another file",
      fileCalled("notes.json", "Hello"),
      "This is not a design from this app, or the file is damaged. Open the file design-system.json from a zip that you downloaded here.",
    ],
    [
      "a file that is too large",
      fileCalled("video.json", Buffer.alloc(5_000_000, " ")),
      "This file is larger than a design can be. Open the file design-system.json from a zip that you downloaded here.",
    ],
    [
      "one from a newer app",
      designFile({ ...acme, schemaVersion: 2 } as unknown as DesignSystem),
      "A newer version of this app probably made this file. Reload the page to get that version, or try again later.",
    ],
    [
      "one with a value that is not allowed",
      designFile({ ...acme, rules: { "cn-button": "bg-[url(//a.b)]" } }),
      /This file has something in it that this app does not know or allow\..+Button, Base: "bg-\[url\(\/\/a\.b\)\]" uses "url\(\)"/,
    ],
  ] as const) {
    test(`says what to do: ${kind}`, async ({ page }) => {
      await openHome(page)

      await fromHome(page, file)

      const problem = fileProblem(page)
      await expect(problem).toHaveAccessibleName(
        `“${file.name}” cannot be opened`
      )
      await expect(problem).toHaveAccessibleDescription(message)
      expect(await storedNames(page)).toEqual([])
      await expect(page).toHaveURL("/")
    })
  }

  test("can be chosen again, and leaves the focus where it was", async ({
    page,
  }) => {
    await storeDesigns(page, { acme })
    await openAddress(page, "/editor?design=acme")
    const wrong = fileCalled("notes.json", "Hello")
    const problem = fileProblem(page)
    const close = problem.getByRole("button", { name: "Close" })

    await fromMenu(page, wrong)
    // A browser only reports a file that is another one than the input has.
    await expect(page.locator("input[type=file]")).toHaveValue("")
    await expect(close).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(problem).toHaveCount(0)
    await expect(designMenu(page)).toBeFocused()
    await fromMenu(page, wrong)
    await expect(problem).toBeVisible()
    await chooseFile(page, wrong, () =>
      problem.getByRole("button", { name: "Choose another file…" }).click()
    )
    await expect(problem).toBeVisible()
    await chooseFile(page, designFile(acme), () =>
      problem.getByRole("button", { name: "Choose another file…" }).click()
    )

    await expectDesign(page, "Acme 2", "16")
    await expect(problem).toHaveCount(0)
  })

  test("leaves the focus on the button in Safari too", async ({ page }) => {
    await openHome(page)
    await chooseFile(page, fileCalled("notes.json", "Hello"), async () => {
      await openFileButton(page).click()
      // Safari does not focus a button that is clicked.
      await openFileButton(page).blur()
    })
    // Before that, Escape would do nothing, and the dialog would open after it.
    await expect(
      fileProblem(page).getByRole("button", { name: "Close" })
    ).toBeFocused()

    await page.keyboard.press("Escape")

    await expect(fileProblem(page)).toHaveCount(0)
    await expect(openFileButton(page)).toBeFocused()
  })

  test("is reported in a window that fits a phone, whatever its name", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 })
    await openHome(page)

    await fromHome(page, fileCalled(`${"x".repeat(200)}.json`, "Hello"))

    const problem = fileProblem(page)
    const edges = await problem.evaluate((dialog) => {
      const { left, right } = dialog.getBoundingClientRect()
      return { left, right }
    })
    expect(edges.left).toBeGreaterThanOrEqual(0)
    expect(edges.right).toBeLessThanOrEqual(360)
    // Not `scrollWidth`: some computers draw letters in whole pixels, and then a
    // line that fits can be one pixel wider than its element.
    const text = await problem.getByRole("heading").evaluate((title) => {
      const range = document.createRange()
      range.selectNodeContents(title)
      const { left, right } = range.getBoundingClientRect()
      return { left, right }
    })
    expect(text.left).toBeGreaterThanOrEqual(edges.left)
    expect(text.right).toBeLessThanOrEqual(edges.right)
  })
})

test.describe("a design that cannot be saved opens as from a link", () => {
  test("because the browser does not allow it", async ({ page }) => {
    await blockStorage(page)
    await openHome(page)

    await fromHome(page, designFile(acme))

    await expectDesign(page, "Acme", "16")
    await expect(page.getByText("Not saved.")).toBeVisible()
  })

  test("because there is no more room", async ({ page }) => {
    await openHome(page)
    await fillStorage(page)

    await fromHome(page, designFile(acme))

    await expectDesign(page, "Acme", "16")
    await expect(sharedBanner(page)).toBeVisible()
    expect(await storedNames(page)).toEqual([])
  })

  test("but not over edits that are not saved either", async ({ page }) => {
    await storeDesigns(page, { bolt: designCalled("Bolt") })
    await openAddress(page, "/editor?design=bolt")
    await expectRadius(page, "10")
    await fillStorage(page)
    await changeRadius(page, "ArrowRight")
    const dialog = page.getByRole("alertdialog", {
      name: "Leave without saving?",
    })

    await fromMenu(page, designFile(acme))
    await dialog.getByRole("button", { name: "Stay" }).click()
    await expectDesign(page, "Bolt", "11")

    await fromMenu(page, designFile(acme))
    await dialog.getByRole("button", { name: "Leave" }).click()
    await expectDesign(page, "Acme", "16")
  })
})
