import { expect, test } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { PREVIEW_VIEWS } from "@/preview/views"
import type { PreviewViewId } from "@/preview/views"
import { FIRST_LOAD, openEditor } from "./support/editor"
import { readFontsOfPage, watchFontFiles } from "./support/fonts"
import {
  cardOf,
  contentsOf,
  fontsLoaded,
  openHome,
  readLayout,
} from "./support/home"
import { waitForHydration } from "./support/hydration"
import { expectView } from "./support/views"

test.describe("the fonts of the pictures", () => {
  /** Every one but Geist, which the page itself has too. */
  const FILES = [
    "figtree-latin-wght-normal.woff2",
    "inter-latin-wght-normal.woff2",
    "jetbrains-mono-latin-wght-normal.woff2",
    "noto-sans-latin-wght-normal.woff2",
    "playfair-display-latin-wght-normal.woff2",
  ]

  for (const width of [390, 1024, 1280]) {
    test(`move nothing when they arrive, at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const files = watchFontFiles(page)
      let release = () => {}
      const released = new Promise<void>((resolve) => (release = resolve))
      await page.route(
        (url) => FILES.some((file) => url.pathname.endsWith(file)),
        async (route) => {
          await released
          await route.continue()
        }
      )
      // The load event waits for the fonts.
      await page.goto("/", { waitUntil: "commit" })
      await waitForHydration(contentsOf(page).title, FIRST_LOAD)
      const geist = "geist-latin-wght-normal.woff2"
      await expect.poll(files).toEqual([...FILES, geist].sort())
      await expect
        .poll(() =>
          page.evaluate(() => document.fonts.check("1rem 'Geist Variable'"))
        )
        .toBe(true)
      const before = await readLayout(page)
      expect(before.length).toBeGreaterThan(30)
      // The text is there already, in another font.
      const title = ".cn-card-title"
      const [waiting] = await readFontsOfPage(page, [
        `li:nth-child(2) ${title}`,
      ])
      expect(waiting).toEqual([{ name: expect.any(String), isWebFont: false }])

      release()
      await expect
        .poll(() => readFontsOfPage(page, [`li:nth-child(2) ${title}`]))
        .toEqual([[{ name: "Inter", isWebFont: true }]])
      await fontsLoaded(page)

      expect(await readLayout(page)).toEqual(before)
      // Only what the page shows.
      expect(files()).toEqual([...FILES, geist].sort())
    })
  }

  test("are those of a new design", async ({ page }) => {
    await openHome(page)
    await fontsLoaded(page)
    const selectors = currentCatalog.styles.flatMap((_, index) =>
      ["title", "description"].map(
        (part) => `li:nth-child(${index + 1}) .cn-card-${part}`
      )
    )

    const used = await readFontsOfPage(page, selectors)

    const web = (name: string) => [{ name, isWebFont: true }]
    expect(
      Object.fromEntries(selectors.map((key, i) => [key, used[i]]))
    ).toEqual(
      Object.fromEntries(
        currentCatalog.styles.flatMap(({ id }, index) => {
          const [heading, body] = FONTS_OF[id] ?? []
          return [
            [selectors[index * 2], web(heading ?? "")],
            [selectors[index * 2 + 1], web(body ?? heading ?? "")],
          ]
        })
      )
    )
  })
})

/** Of the title and the text. With one name, both have the same. */
const FONTS_OF: Readonly<Record<string, ReadonlyArray<string>>> = {
  nova: ["Geist"],
  vega: ["Inter"],
  maia: ["Figtree"],
  lyra: ["JetBrains Mono"],
  mira: ["Inter"],
  luma: ["Inter"],
  sera: ["Playfair Display", "Noto Sans"],
  rhea: ["Inter"],
}

for (const width of [390, 768, 1280]) {
  test(`the styles line up at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await openHome(page)
    await fontsLoaded(page)

    const cards = await page.locator("li:has([inert])").evaluateAll((items) =>
      items.map((item) => {
        const picture = item.querySelector("[inert]")
        const card = picture?.querySelector(".cn-card")
        if (!picture || !card) throw new Error("There is no picture.")
        const frame = picture.getBoundingClientRect()
        const inside = card.getBoundingClientRect()
        return {
          top: frame.top,
          height: frame.height,
          name: item.querySelector("h3")?.getBoundingClientRect().top,
          // The picture shows all of it.
          room: Math.min(
            inside.top - frame.top,
            frame.bottom - inside.bottom,
            inside.left - frame.left,
            frame.right - inside.right
          ),
        }
      })
    )

    expect(cards).toHaveLength(currentCatalog.styles.length)
    const columns = width < 1000 ? 2 : 4
    for (const [index, card] of cards.entries()) {
      const first = cards[index - (index % columns)]
      expect(card).toMatchObject({
        top: first?.top,
        height: first?.height,
        name: first?.name,
      })
      expect(card.room).toBeGreaterThan(4)
    }
  })
}

/** The parts of the picture, by the view that has them too. */
const PICTURE_PARTS = {
  component: [
    ".cn-button-variant-default.cn-button-size-default",
    ".cn-button-variant-outline.cn-button-size-default",
  ],
  dashboard: [],
  settings: [
    ".cn-card",
    ".cn-card-header",
    ".cn-card-title",
    ".cn-card-description",
    ".cn-card-footer",
    ".cn-input",
  ],
  "sign-in": [".cn-badge-variant-secondary"],
} as const satisfies Record<PreviewViewId, ReadonlyArray<string>>

for (const { id: styleId, label } of currentCatalog.styles) {
  test(`the picture of ${label} looks like the preview`, async ({ page }) => {
    // Wide enough for the preview to have the same breakpoints.
    await page.setViewportSize({ width: 1600, height: 900 })
    await openHome(page)
    const picture = cardOf(page, label).locator("[inert]")
    const inPicture: Record<string, unknown> = {}
    for (const part of Object.values(PICTURE_PARTS).flat()) {
      inPicture[part] = await picture.locator(part).evaluate(readLook)
    }

    const { preview } = await openEditor(
      page,
      createDesign(currentCatalog, styleId, "Test")
    )
    const inPreview: Record<string, unknown> = {}
    for (const { id, label: view } of PREVIEW_VIEWS) {
      await page.getByRole("button", { name: view, exact: true }).click()
      await expectView(preview, id)
      for (const part of PICTURE_PARTS[id]) {
        const element = preview.locator(part).filter({ visible: true }).first()
        inPreview[part] = await element.evaluate(readLook)
      }
    }

    expect(inPicture).toEqual(inPreview)
  })
}

/** What a style decides, and not the text or the room that there is. */
function readLook(element: Element): Record<string, string> {
  const style = getComputedStyle(element)
  const isCard = element.matches("[class*=cn-card]")
  // In some styles it has a text size without a line height.
  const isBadge = element.matches(".cn-badge")
  return Object.fromEntries(
    [
      // A card is as high as what is in it, and a badge as the lines around it.
      ...(isCard || isBadge ? [] : ["height"]),
      ...(isBadge ? [] : ["line-height"]),
      "background-color",
      "border",
      "border-radius",
      "box-shadow",
      "color",
      "font-family",
      "font-size",
      "font-weight",
      "gap",
      "letter-spacing",
      "padding",
      "text-transform",
    ].map((property) => [property, style.getPropertyValue(property)])
  )
}
