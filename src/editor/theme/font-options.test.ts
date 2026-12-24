import { describe, expect, it } from "vitest"
import type { CatalogFont, FontType } from "@/domain/catalog"
import { groupByType, hasOption, listCodeFonts } from "./font-options"

const lora = createFont("Lora", "serif")
const geist = createFont("Geist", "sans")
const inter = createFont("Inter", "sans")
const jetBrains = createFont("JetBrains Mono", "mono")

describe("groupByType", () => {
  it("has the types in a fixed order, and the fonts in the catalog's", () => {
    const groups = groupByType([lora, geist, inter])

    expect(
      groups.map(({ label, items }) => [label, items.map((item) => item.label)])
    ).toEqual([
      ["Sans serif", ["Geist", "Inter"]],
      ["Serif", ["Lora"]],
    ])
  })
})

describe("listCodeFonts", () => {
  const labelsFor = (startValue: string) =>
    listCodeFonts(startValue, [geist, jetBrains]).flatMap(({ items }) =>
      items.map(({ label }) => label)
    )

  it("has the system fonts of a style that starts with them", () => {
    expect(labelsFor("ui-monospace, monospace")).toEqual([
      "System default",
      "JetBrains Mono",
    ])
  })

  it("has each font once for a style that starts with one of them", () => {
    expect(labelsFor(jetBrains.value)).toEqual(["JetBrains Mono"])
  })
})

describe("hasOption", () => {
  it("compares the whole value", () => {
    const groups = groupByType([geist, lora])

    expect(hasOption(groups, lora.value)).toBe(true)
    expect(hasOption(groups, "Lora")).toBe(false)
  })
})

function createFont(label: string, type: FontType): CatalogFont {
  const id = label.toLowerCase()
  return {
    id,
    label,
    type,
    value: `'${label}', x`,
    packageName: id,
    google: { importName: label, subsets: [] },
  }
}
