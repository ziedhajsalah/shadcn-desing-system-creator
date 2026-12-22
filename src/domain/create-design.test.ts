import { expect, it } from "vitest"
import { createDesign } from "@/domain/create-design"
import { testCatalog } from "@/domain/test-catalog"

it("creates a design with no edits", () => {
  expect(createDesign(testCatalog, "nova", "Acme")).toEqual({
    schemaVersion: 1,
    name: "Acme",
    style: "nova",
    catalogVersion: "test-1",
    tokens: { shared: {}, light: {}, dark: {} },
    rules: {},
  })
})

it("throws for a style the catalog does not have", () => {
  expect(() => createDesign(testCatalog, "luma", "Acme")).toThrow(/luma/)
})
