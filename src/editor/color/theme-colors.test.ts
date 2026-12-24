import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { catalogs, currentCatalog } from "@/catalog"
import type { CatalogStyle } from "@/domain/catalog"
import { CONTRAST_PAIRS } from "@/domain/color/contrast-pairs"
import type { ContrastPair } from "@/domain/color/contrast-pairs"
import { findLowContrast } from "@/domain/color/find-low-contrast"
import { formatColor } from "@/domain/color/format-color"
import { readColor } from "@/domain/color/read-color"
import { fitsSrgb } from "@/domain/color/srgb"

// The domain cannot import the catalog, so its functions meet shadcn's real
// colours here.

function colorsOf({ tokens }: CatalogStyle) {
  return [...Object.entries(tokens.light), ...Object.entries(tokens.dark)]
}

const everyStyle = catalogs.flatMap(({ version, styles }) =>
  styles.map((style) => ({ ...style, version }))
)

describe.each(everyStyle)("$label's colours in $version", (style) => {
  it("are written the way this app writes them", () => {
    const colors = colorsOf(style)
    expect(colors).toHaveLength(62)
    for (const [id, value] of colors) {
      const color = readColor(value)
      if (!color.ok) throw new Error(`${id}: ${color.error.message}`)
      expect(formatColor(color.value), id).toBe(value)
      expect(fitsSrgb(color.value), id).toBe(true)
    }
  })
})

// If a new catalog changes this list, look at how the panel explains it: these
// warnings are about shadcn's own choices.
describe("the low contrasts in shadcn's own styles", () => {
  const OFTEN = {
    "muted-foreground on muted": 4.35,
    "destructive on destructive": 3.98,
  }

  it.each([
    ["nova", OFTEN],
    ["vega", OFTEN],
    ["maia", { ...OFTEN, "muted-foreground on input": 4.43 }],
    ["lyra", OFTEN],
    ["mira", OFTEN],
    ["luma", { ...OFTEN, "muted-foreground on input": 4.24 }],
    ["sera", { ...OFTEN, "muted-foreground on muted": 4.4 }],
    ["rhea", { ...OFTEN, "muted-foreground on input": 4.24 }],
  ])("are only in light mode, in %s", (styleId, expected) => {
    const style = currentCatalog.styles.find(({ id }) => id === styleId)
    if (!style) throw new Error(`The catalog has no style ${styleId}.`)
    const { light, dark } = findLowContrast(style.tokens, styleId)

    expect(dark).toEqual([])
    expect(
      Object.fromEntries(
        light.map(({ pair: { text, background }, ratio }) => [
          `${text} on ${background}`,
          Number(ratio.toFixed(2)),
        ])
      )
    ).toEqual(expected)
  })
})

describe.each(currentCatalog.styles)("$label's rules", ({ id }) => {
  // Almost every colour is in the style. Only tabs have one in the component.
  const classNames = [`style-${id}.css`, "tabs.tsx"].flatMap((name) =>
    readFileSync(
      `src/catalog/${currentCatalog.version}/upstream/${name}`,
      "utf8"
    ).split(/[\s;"]+/)
  )
  /** Finds the class with any modifiers in front, such as `hover:`. */
  const isUsed = (className: string) =>
    classNames.some((used) => used.split(":").at(-1) === className)

  // The sidebar's main colour is in shadcn's example sidebars, not in a rule.
  const pairs = CONTRAST_PAIRS.filter(
    ({ background, styles = [id] }) =>
      background !== "sidebar-primary" && styles.includes(id)
  )

  it.each(pairs)("have $text on $background", (pair) => {
    const [text, background] = classesOf(pair)
    expect(isUsed(text), text).toBe(true)
    // The page itself has its colours from shadcn's base styles.
    if (pair.background !== "background") {
      expect(isUsed(background), background).toBe(true)
    }
  })
})

// The styles differ here, so a new one can have a tint that no pair has.
it.each(currentCatalog.styles)(
  "every background of $label's fields is in a pair",
  ({ id, rules }) => {
    const known = CONTRAST_PAIRS.filter(
      ({ text, styles = [id] }) =>
        text === "muted-foreground" && styles.includes(id)
    ).flatMap((pair) => {
      const [, background] = classesOf(pair)
      const { scheme } = pair
      return [
        scheme !== "dark" && background,
        scheme !== "light" && `dark:${background}`,
      ]
    })
    const used = (["cn-input", "cn-select-trigger"] as const).flatMap((rule) =>
      (rules[rule] ?? "")
        .split(" ")
        .filter((className) => /^(dark:)?bg-(?!transparent)/.test(className))
    )
    expect(known).toEqual(expect.arrayContaining(used))
  }
)

function classesOf(pair: ContrastPair): readonly [string, string] {
  return [
    `text-${pair.text}${suffix(pair.textOpacity)}`,
    `bg-${pair.background}${suffix(pair.backgroundOpacity)}`,
  ]
}

function suffix(opacity: number | undefined): string {
  return opacity === undefined ? "" : `/${Math.round(opacity * 100)}`
}
