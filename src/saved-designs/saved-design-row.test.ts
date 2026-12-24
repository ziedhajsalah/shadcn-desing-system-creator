import { expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { savedDesigns } from "./saved-design-row"

const changedAt = new Date()
const catalogVersion = currentCatalog.version

it("a saved design has the name of its style, and a broken one has none", () => {
  const list = savedDesigns({
    designs: [
      { id: "a", name: "Acme", style: "sera", catalogVersion, changedAt },
      // From a version that this app does not have.
      {
        id: "b",
        name: "Bolt",
        style: "x",
        catalogVersion: "2020-01",
        changedAt,
      },
    ],
    unreadable: [
      { id: "c", name: null, error: { code: "damaged", message: "Damaged." } },
    ],
  })

  expect(list.map(({ name, style }) => [name, style])).toEqual([
    ["Acme", "Sera"],
    ["Bolt", "x"],
    ["Damaged design", null],
  ])
})
