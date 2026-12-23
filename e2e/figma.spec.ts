import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import type { ColorTokenId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { downloadFrom } from "./support/download"
import { openEditor, openOtherClasses } from "./support/editor"
import { openExport } from "./support/export"
import { findFont } from "./support/fonts"

const unedited = createDesign(currentCatalog, "nova", "Test")

/** One of each kind that someone can type. The last two are outside sRGB. */
const COLORS = [
  "#1e40af",
  "#f5c",
  "#fff7ed",
  "#0ea5e980",
  "rgb(12 200 99)",
  "rgba(250, 20, 130, 0.35)",
  "hsl(222 47% 11%)",
  "hsl(12 90% 60% / 5%)",
  "oklch(0.62 0.19 259.8)",
  "oklch(1 0 0 / 10%)",
  "oklch(0.7 0.35 150)",
  "oklch(0.6 0.35 30 / 0.5)",
]
type Colors = Readonly<Record<ColorTokenId, string>>

test("both files have the colours that the browser shows", async ({ page }) => {
  // Every token has another colour in dark.
  const light = pickColors(0)
  const dark = pickColors(5)
  await openEditor(page, { ...unedited, tokens: { shared: {}, light, dark } })
  const dialog = await openExport(page, "Figma")

  for (const [mode, colors] of Object.entries({ Light: light, Dark: dark })) {
    const { name, content } = await downloadFrom(
      dialog.getByRole("button", { name: `Download ${mode}.tokens.json` })
    )
    expect(name).toBe(`${mode}.tokens.json`)

    const file = JSON.parse(content)
    expect(file.$extensions).toEqual({ "com.figma.modeName": mode })
    const shown = await readShownColors(page, colors)
    expect(Object.keys(file.color)).toEqual(Object.keys(shown))
    for (const [id, bytes] of Object.entries(shown)) {
      const { $type, $value } = file.color[id]
      const { colorSpace, components, alpha, hex } = $value
      expect.soft([$type, colorSpace], id).toEqual(["color", "srgb"])
      expect
        .soft([...components, alpha].map(toByte), `${mode} ${id}`)
        .toEqual(bytes)
      expect.soft(hex, `${mode} ${id}`).toBe(toHex(bytes.slice(0, 3)))
    }
  }
})

test("both files have the radius, the spacing and the fonts", async ({
  page,
}) => {
  await openEditor(page, {
    ...unedited,
    tokens: {
      shared: {
        radius: "1rem",
        spacing: "0.3125rem",
        "font-sans": findFont("lora").value,
        "font-mono": findFont("jetbrains-mono").value,
      },
      light: {},
      dark: {},
    },
  })
  const dialog = await openExport(page, "Figma")

  for (const button of await dialog
    .getByRole("button", { name: /^Download/ })
    .all()) {
    const { content } = await downloadFrom(button)
    expect(JSON.parse(content)).toMatchObject({
      radius: { $type: "dimension", $value: { value: 16, unit: "px" } },
      spacing: { $type: "dimension", $value: { value: 5, unit: "px" } },
      font: {
        sans: { $type: "fontFamily", $value: "Lora" },
        // It follows the body font.
        heading: { $type: "fontFamily", $value: "Lora" },
        mono: { $type: "fontFamily", $value: "JetBrains Mono" },
      },
    })
  }
  await expect(dialog).not.toContainText("Not included:")
})

test("the tab says what the files do not have", async ({ page }) => {
  const { select } = await openEditor(page, {
    ...unedited,
    tokens: {
      shared: { "shadow-md": "4px 4px 0 0 oklch(0.6 0.2 30)" },
      light: { primary: "oklch(0.7 0.35 150)" },
      dark: { ring: "oklch(0.6 0.35 30)" },
    },
  })
  await select("Button")
  await (await openOtherClasses(page)).fill("p-9")
  const dialog = await openExport(page, "Figma")

  await expect(dialog).toContainText(
    "Components, their states and shadows are not included. The files have your colours, radius, spacing and fonts. This design also changes Button and the shadows. The install command and the zip include that."
  )
  await expect(dialog).toContainText("Not included: Code font.")
  await expect(dialog).toContainText(
    "Figma only imports sRGB colours, so it gets the nearest one for Main colour and Focus ring."
  )
  await dialog
    .getByRole("button", { name: "Show the install command" })
    .press("Enter")
  await expect(dialog.getByLabel("Install the design")).toBeVisible()
})

test("the tab says only what applies to an unedited design", async ({
  page,
}) => {
  await openEditor(page)
  const dialog = await openExport(page, "Figma")

  await expect(dialog).toContainText(
    "Components, their states such as hover and focus, and shadows are not included."
  )
  await expect(dialog).toContainText("You need a paid or Education plan")
  await expect(dialog).not.toContainText("This design also changes")
  await expect(dialog).not.toContainText("sRGB")
  await expect(
    dialog.getByRole("button", { name: "Show the install command" })
  ).toBeHidden()
})

test("the tabs fit on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await openEditor(page)
  const dialog = await openExport(page, "Figma")

  // More than 0 would let the whole dialog scroll sideways.
  const overflow = await dialog.evaluate(
    ({ scrollWidth, clientWidth }) => scrollWidth - clientWidth
  )
  expect(overflow).toBe(0)
})

function pickColors(start: number): Colors {
  return Object.fromEntries(
    COLOR_TOKEN_IDS.map((id, index) => [
      id,
      COLORS[(start + index) % COLORS.length],
    ])
  ) as Colors
}

/**
 * Red, green, blue and opacity as the browser itself draws them, from 0 to 255.
 * A translucent pixel is less exact, so the colour is read without its opacity.
 */
function readShownColors(
  page: Page,
  colors: Colors
): Promise<Record<string, Array<number>>> {
  // Not with "oklch(from …)": Chromium drops the hue of a pale colour there.
  return page.evaluate((all) => {
    const canvas = new OffscreenCanvas(1, 1)
    const context = canvas.getContext("2d", { willReadFrequently: true })
    if (!context) throw new Error("The browser has no canvas.")
    const draw = (color: string): Array<number> => {
      context.clearRect(0, 0, 1, 1)
      // It ignores a colour that it cannot read.
      if (!CSS.supports("color", color)) throw new Error(color)
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      return [...context.getImageData(0, 0, 1, 1).data]
    }
    return Object.fromEntries(
      Object.entries(all).map(([id, color]) => [
        id,
        [
          ...draw(`color(from ${color} srgb r g b / 1)`).slice(0, 3),
          ...draw(color).slice(3),
        ],
      ])
    )
  }, colors)
}

function toByte(value: number): number {
  return Math.round(value * 255)
}

function toHex(bytes: ReadonlyArray<number>): string {
  return `#${bytes.map((byte) => byte.toString(16).padStart(2, "0")).join("")}`
}
