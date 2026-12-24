import { expect, test } from "@playwright/test"
import type { FrameLocator, Locator, Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { OTHER_ICONS } from "@/catalog/test-version/create-test-catalog"
import type { IconLibraryId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { PREVIEW_VIEWS } from "@/preview/views"
import { openEditor } from "./support/editor"
import { downloadZip, openExport } from "./support/export"
import { olderCatalog } from "./support/older-version"
import { expectView } from "./support/views"

/** A style with the icons of each library. */
const STYLES = [
  ["nova", "lucide"],
  ["maia", "hugeicons"],
  ["lyra", "phosphor"],
] as const

/** What an install needs for the icons of each library. */
const PACKAGES: Readonly<Record<IconLibraryId, string>> = {
  lucide: "lucide-react",
  hugeicons: "@hugeicons/react @hugeicons/core-free-icons",
  phosphor: "@phosphor-icons/react",
}

const DASHBOARD = PREVIEW_VIEWS[1]

for (const [style, library] of STYLES) {
  const unedited = createDesign(currentCatalog, style, "Icons")

  test.describe(`${style} has icons of ${library}`, () => {
    test("in the component view", async ({ page }) => {
      const { preview, sample } = await openEditor(page, unedited)

      // One that we draw, and those that shadcn's components bring.
      for (const name of [
        "button/default/icon",
        "checkbox/checked/default",
        "select/default-value/default",
        "select/list",
        "select/scroll-buttons/default",
      ]) {
        expect(await librariesOf(sample(name)), name).toEqual([library])
      }
      expect(await librariesOf(preview.locator("body"))).toEqual([library])
    })

    test("on the example pages, and in their popups", async ({ page }) => {
      const { preview } = await openEditor(page, unedited)
      const body = preview.locator("body")

      for (const view of PREVIEW_VIEWS) {
        await showView(page, preview, view)
        expect(await librariesOf(body), view.id).toEqual([library])
      }

      await showView(page, preview, DASHBOARD)
      await preview.getByRole("button", { name: "New order" }).click()
      const dialog = preview.getByRole("dialog", { name: "New order" })
      const close = dialog.getByRole("button", { name: "Close" })
      expect(await librariesOf(close)).toEqual([library])

      await dialog.getByRole("combobox", { name: "Delivery" }).click()
      const chosen = preview.getByRole("option", { selected: true })
      expect(await librariesOf(chosen)).toEqual([library])
    })

    test("with the size of the rule", async ({ page }) => {
      const { sample } = await openEditor(page, {
        ...unedited,
        rules: {
          // Written as in shadcn's own rules, or the size in "cn-button" wins.
          "cn-button-size-icon": "size-12 [&_svg:not([class*='size-'])]:size-7",
          "cn-checkbox-indicator": "grid [&>svg]:size-2",
        },
      })

      await expectSize(sample("button/default/icon").locator("svg"), 28)
      await expectSize(sample("checkbox/checked/default").locator("svg"), 8)
      // This rule is not edited: its icon has `size-4` in every style.
      await expectSize(
        sample("select/default-value/default").locator("svg"),
        16
      )
    })

    test("in the zip", async ({ page }) => {
      await openEditor(page, unedited)
      const dialog = await openExport(page, "Zip")
      const command = dialog.getByLabel("1. Install the packages")
      await expect(command).toHaveValue(
        `npm install @base-ui/react class-variance-authority cn ${PACKAGES[library]}`
      )

      const { files } = await downloadZip(dialog)
      expect(files["README.md"]).toContain(await command.inputValue())
      const [firstPackage] = PACKAGES[library].split(" ")
      expect(files["components/ui/dialog.tsx"]).toContain(
        `from "${firstPackage}"`
      )
    })
  })
}

test("another style changes the icons that are shown", async ({ page }) => {
  const { preview } = await openEditor(
    page,
    createDesign(currentCatalog, "nova", "First")
  )
  const body = preview.locator("body")
  expect(await librariesOf(body)).toEqual(["lucide"])

  await openEditor(page, createDesign(currentCatalog, "lyra", "Second"))
  await expect.poll(() => librariesOf(body)).toEqual(["phosphor"])
})

test("an upgrade changes the icons, and undo changes them back", async ({
  page,
}) => {
  const older = createDesign(olderCatalog, OTHER_ICONS.styleId, "Older")
  const { preview } = await openEditor(page, older)
  const body = preview.locator("body")
  expect(await librariesOf(body)).toEqual(["lucide"])

  await page.getByRole("button", { name: "See what changes" }).click()
  const dialog = page.getByRole("dialog")
  const icons = dialog.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: "Icons", exact: true }),
  })
  await expect(icons).toHaveText(/Removed: Lucide.*Added: Phosphor/)
  await dialog.getByRole("button", { name: "Upgrade" }).click()
  await expect.poll(() => librariesOf(body)).toEqual(["phosphor"])

  await page.getByRole("button", { name: "Undo" }).click()
  await expect.poll(() => librariesOf(body)).toEqual(["lucide"])
})

/** Which libraries the icons in an element are from, by how each one draws. */
async function librariesOf(element: Locator): Promise<Array<IconLibraryId>> {
  await expect(element.locator("svg").first()).toBeAttached()
  return element.locator("svg").evaluateAll((icons) => {
    const names = icons.map((icon) => {
      if (icon.classList.contains("lucide")) return "lucide"
      // Phosphor fills its shapes, and Hugeicons draws lines.
      return icon.getAttribute("viewBox") === "0 0 256 256"
        ? "phosphor"
        : "hugeicons"
    })
    return [...new Set(names)]
  })
}

async function expectSize(icon: Locator, pixels: number) {
  await expect(icon).toHaveCSS("width", `${pixels}px`)
  await expect(icon).toHaveCSS("height", `${pixels}px`)
}

async function showView(
  page: Page,
  preview: FrameLocator,
  { id, label }: (typeof PREVIEW_VIEWS)[number]
) {
  await page
    .getByRole("group", { name: "Preview", exact: true })
    .getByRole("button", { name: label })
    .click()
  await expectView(preview, id)
}
