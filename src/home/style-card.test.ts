import { expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { startingFonts } from "./starting-fonts"
import { STYLE_DESCRIPTIONS } from "./style-descriptions"

it("every style of the catalog has a description, and nothing else has", () => {
  expect(Object.keys(STYLE_DESCRIPTIONS).sort()).toEqual(
    currentCatalog.styles.map(({ id }) => id).sort()
  )
})

it.each([
  ["nova", ["Geist"]],
  ["lyra", ["JetBrains Mono"]],
  ["sera", ["Playfair Display", "Noto Sans"]],
])("%s starts with the fonts %j", (id, labels) => {
  const [style] = currentCatalog.styles.filter((other) => other.id === id)

  expect(
    startingFonts(style!, currentCatalog).map(({ label }) => label)
  ).toEqual(labels)
})
