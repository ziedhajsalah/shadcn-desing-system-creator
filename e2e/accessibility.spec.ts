import { AxeBuilder } from "@axe-core/playwright"
import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { setRule, setSharedToken } from "@/domain/edit-design"
import { waitForAnimations } from "./support/animations"
import { colorControls, openAllColors } from "./support/colors"
import {
  navItem,
  openEditor,
  openEditorAt,
  openOtherClasses,
  panelField,
  payloadOf,
} from "./support/editor"
import {
  chooseFile,
  fileCalled,
  fileProblem,
  openFileButton,
} from "./support/files"
import { waitForHydration } from "./support/hydration"
import {
  chooseInMenu,
  designCalled,
  designMenu,
  fillStorage,
  openAddress,
  renameTo,
  showRadius,
  storeDesigns,
  storedTexts,
} from "./support/saved-designs"
import { olderDesign } from "./support/older-version"
import { openShare, payloadOfText, sharedBanner } from "./support/sharing"
import { findLowContrast } from "./support/ui-contrast"

const TEXT_WITH_UNKNOWN_RULE = JSON.stringify({
  ...designCalled("Acme"),
  rules: { "cn-nope": "p-4" },
})
const LINK_WITH_UNKNOWN_RULE = `/editor#${payloadOfText(TEXT_WITH_UNKNOWN_RULE)}`
const FILE_WITH_UNKNOWN_RULE = fileCalled("a.json", TEXT_WITH_UNKNOWN_RULE)

test.describe("every control has a name, and every colour enough contrast", () => {
  // Nothing has to scroll, because axe leaves out what is outside of the panel.
  test.use({ viewport: { width: 1280, height: 2000 } })
  test.setTimeout(60_000)

  test("on the pages without the editor", async ({ page }) => {
    await storeDesigns(page, { acme: designCalled("Acme"), bolt: "{" })
    await page.reload()
    await waitForHydration(page.getByRole("link", { name: "Acme" }))
    await expectAccessible(page)
    await chooseFile(page, FILE_WITH_UNKNOWN_RULE, () =>
      openFileButton(page).click()
    )
    await expect(fileProblem(page)).toBeVisible()
    await expectAccessible(page)

    for (const address of [
      "/editor?design=bolt",
      "/editor?design=no",
      LINK_WITH_UNKNOWN_RULE,
    ]) {
      await openAddress(page, address)
      await expect(page.getByRole("link", { name: "Acme" })).toBeVisible()
      await expectAccessible(page)
    }
  })

  test("in the theme", async ({ page }) => {
    const { select, setColorScheme } = await openEditorAt(page, "Colours")
    await openAllColors(page)
    await expectAccessible(page)

    const { text, swatch } = colorControls(page, "Main colour")
    await text.fill("nonsense")
    await text.press("Enter")
    await expect(text).toHaveAttribute("aria-invalid", "true")
    await expectAccessible(page)
    // Hard to read, and too vivid for a screen.
    await text.fill("oklch(0.7 0.35 150)")
    await text.press("Enter")
    await expect(page.getByText("in light").first()).toBeVisible()
    await swatch.click()
    await expect(page.getByRole("button", { name: "Use that" })).toBeVisible()
    await expectAccessible(page)
    await page.keyboard.press("Escape")
    await setColorScheme("dark")
    await expectAccessible(page)

    for (const section of ["Radius and spacing", "Shadows", "Fonts"]) {
      await select(section)
      await expectAccessible(page)
    }
    await page.getByRole("combobox", { name: "Body" }).click()
    await expect(page.getByRole("option").first()).toBeVisible()
    await expectAccessible(page)
  })

  test("in a component", async ({ page }) => {
    const { selectPart, setColorScheme } = await openEditor(page)
    await selectPart("Button", "Variant outline")
    const height = panelField(page, "Height in pixels")
    await height.fill("nonsense")
    await height.press("Enter")
    await expect(height).toHaveAttribute("aria-invalid", "true")
    await (await openOtherClasses(page)).fill("nonsense-class")
    await expect(
      page.getByRole("alert").filter({ hasText: "nonsense-class" })
    ).toBeVisible()
    await expectAccessible(page)
    // With a button that goes to the part, and one that goes to "Spacing".
    await selectPart("Card", "Header")
    await expectAccessible(page)
    await setColorScheme("dark")
    await navItem(page, "Button").click()

    for (const name of ["Part", "State", /^Background/]) {
      await page.getByRole("combobox", { name }).first().click()
      await expect(page.getByRole("option").first()).toBeVisible()
      await expectAccessible(page)
      await page.keyboard.press("Escape")
      await expect(page.getByRole("option")).toHaveCount(0)
    }
  })

  test("in what offers a newer version", async ({ page }) => {
    // Changed here and in the newest version, so that the dialog says all it can.
    const older = olderDesign(
      "Shop",
      setSharedToken("radius", "1rem"),
      setRule("cn-button-size-default", "h-10 px-6"),
      setRule("cn-badge-variant-plain", "underline")
    )
    await openEditorAt(page, "Colours", older)
    await expectAccessible(page)
    await page.getByRole("button", { name: "See what changes" }).click()
    await expect(page.getByRole("dialog")).toBeVisible()
    await expectAccessible(page)
  })

  test("in menus, dialogs and notices", async ({ page }) => {
    await storeDesigns(page, { acme: designCalled("Acme"), bolt: "{" })
    await openAddress(page, `/editor#${payloadOf(designCalled("Acme"))}`)
    await expect(sharedBanner(page)).toBeVisible()
    await expectAccessible(page)
    await openAddress(page, "/editor?design=acme")
    await openShare(page)
    await expectAccessible(page)
    await page.keyboard.press("Escape")
    await page.getByRole("button", { name: "Export" }).click()
    const dialog = page.getByRole("dialog", { name: "Export" })
    for (const tab of ["Install command", "CSS", "Zip", "Figma"]) {
      await dialog.getByRole("tab", { name: tab }).click()
      await expectAccessible(page)
    }
    await page.keyboard.press("Escape")

    await designMenu(page).click()
    await page.getByRole("menuitem", { name: "Delete this design…" }).hover()
    await expectAccessible(page)
    await page.keyboard.press("Escape")
    await chooseInMenu(page, "Delete this design…")
    await expect(page.getByRole("alertdialog")).toBeVisible()
    await expectAccessible(page)
    await page.keyboard.press("Escape")
    await renameTo(page, " ")
    await expect(page.getByText("Enter a name.")).toBeVisible()
    await expectAccessible(page)
    await page.keyboard.press("Escape")

    await page.getByRole("button", { name: "Undo" }).hover()
    await expect(page.locator("[data-slot=tooltip-content]")).toBeVisible()
    await expectAccessible(page)

    const { slider } = await showRadius(page)
    await fillStorage(page)
    await slider.press("ArrowRight")
    await expect(page.getByText("Not saved.")).toBeVisible()
    await expectAccessible(page)
  })

  async function expectAccessible(page: Page) {
    await waitForAnimations(page.locator("html"))
    // A design can have any colours, so the preview is not a part of this.
    const { violations } = await new AxeBuilder({ page })
      .exclude("iframe")
      // Lists and menus are at the end of the page, outside of its landmarks.
      .disableRules("region")
      .analyze()
    const problems = violations.flatMap(({ id, nodes }) =>
      nodes.map(({ html }) => `${id}: ${html.slice(0, 200)}`)
    )
    expect(problems).toEqual([])
    expect(await findLowContrast(page)).toEqual([])
  }
})

test("the editor has landmarks and headings to jump to", async ({ page }) => {
  await openEditorAt(page, "Button")

  await expect(page.locator("body")).toMatchAriaSnapshot(`
    - banner:
      - heading "Editor" [level=1]
    - navigation "Design":
      - region "Theme":
        - heading "Theme" [level=2]
      - region "Components":
        - heading "Components" [level=2]
    - region "Button":
      - heading "Button" [level=2]
      - region "Size":
        - heading "Size" [level=3]
      - heading /Other classes/ [level=3]
    - main:
      - heading "Preview" [level=2]
      - iframe
  `)
  await expect(page.locator("iframe")).toHaveAccessibleName("Preview")
})

test.describe("screen readers hear", () => {
  test("that a design is saved, but not at each step", async ({ page }) => {
    await openEditorAt(page, "Radius and spacing")
    const { slider } = await showRadius(page)
    const status = page.getByRole("banner").getByRole("status")
    const savedRadius = async () => {
      const [text] = Object.values(await storedTexts(page))
      return text && JSON.parse(text).design.tokens.shared.radius
    }
    await expect(status).toBeEmpty()
    await slider.press("ArrowRight")
    await expect(status).toHaveText("The design is saved in this browser.")

    const changes = await status.evaluateHandle((element) => {
      const seen: Array<string> = []
      new MutationObserver(() => seen.push(element.textContent)).observe(
        element,
        { childList: true, characterData: true, subtree: true }
      )
      return seen
    })
    await slider.press("ArrowRight")
    await expect.poll(savedRadius).toBe("0.75rem")
    expect(await changes.jsonValue()).toEqual([])

    // Again after a problem, which has a message of its own.
    await fillStorage(page)
    await page.getByRole("slider", { name: "Spacing" }).press("ArrowRight")
    const notice = page.locator("[aria-live=assertive]")
    await expect(notice).toContainText("Not saved.")
    await expect(status).toBeEmpty()
    await page.evaluate(() => localStorage.removeItem("filler"))
    await page.getByRole("button", { name: "Try again" }).click()
    await expect(status).toHaveText("The design is saved in this browser.")
  })

  test("what is wrong in a field", async ({ page }) => {
    const { select } = await openEditor(page)
    for (const [item, field, problem] of [
      [
        "Colours",
        colorControls(page, "Main colour").text,
        /is not a colour this app can read/,
      ],
      ["Shadows", page.getByRole("textbox", { name: "CSS" }), /^Write each/],
      ["Button", panelField(page, "Height in pixels"), /^Use a number/],
    ] as const) {
      await select(item)
      await field.fill("nonsense")
      await field.blur()

      // At once, and again when someone comes back to the field.
      await expect(
        page.getByRole("alert").filter({ hasText: problem })
      ).toBeVisible()
      await expect(field).toHaveAttribute("aria-invalid", "true")
      await expect(field).toHaveAccessibleDescription(problem)
    }
  })
})
