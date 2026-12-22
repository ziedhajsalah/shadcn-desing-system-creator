import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import novaCss from "@/catalog/2026-12/upstream/style-nova.css?raw"
import tabsSource from "@/catalog/2026-12/upstream/tabs.tsx?raw"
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

describe.each(currentCatalog.styles)("$label's colours", (style) => {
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
it("shadcn's own Nova has two low contrasts, both in light mode", () => {
  const nova = currentCatalog.styles.find(({ id }) => id === "nova")
  if (!nova) throw new Error("The catalog has no Nova.")
  const { light, dark } = findLowContrast(nova.tokens)

  expect(dark).toEqual([])
  expect(
    light.map(({ pair, ratio }) => [
      pair.text,
      pair.background,
      Number(ratio.toFixed(2)),
    ])
  ).toEqual([
    ["muted-foreground", "muted", 4.35],
    ["destructive", "destructive", 3.98],
  ])
})

describe("every contrast pair is in shadcn's rules", () => {
  // The sidebar's main colour is in shadcn's example sidebars, not in a rule.
  const pairs = CONTRAST_PAIRS.filter(
    ({ background }) => background !== "sidebar-primary"
  )
  // Almost every colour is in the style. Only tabs have one in the component.
  const classNames = `${novaCss} ${tabsSource}`.split(/[\s;"]+/)
  /** Finds the class with any modifiers in front, such as `hover:`. */
  const isUsed = (className: string) =>
    classNames.some((used) => used.split(":").at(-1) === className)

  it.each(pairs)("$text on $background", (pair) => {
    const [text, background] = classesOf(pair)
    expect(isUsed(text), text).toBe(true)
    // The page itself has its colours from shadcn's base styles.
    if (pair.background !== "background") {
      expect(isUsed(background), background).toBe(true)
    }
  })
})

function classesOf(pair: ContrastPair): readonly [string, string] {
  return [
    `text-${pair.text}${suffix(pair.textOpacity)}`,
    `bg-${pair.background}${suffix(pair.backgroundOpacity)}`,
  ]
}

function suffix(opacity: number | undefined): string {
  return opacity === undefined ? "" : `/${Math.round(opacity * 100)}`
}
