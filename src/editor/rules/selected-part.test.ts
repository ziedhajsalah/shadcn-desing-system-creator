import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { findPart } from "./find-part"
import { selectedState, selectionOf } from "./selected-part"

const button = findPart(currentCatalog, "cn-button-size-lg")!
const title = findPart(currentCatalog, "cn-card-title")!

describe("selectionOf", () => {
  it("keeps a state that the part can be in", () => {
    expect(selectionOf(button, "hover")).toMatchObject({ stateId: "hover" })
  })

  it("goes back to the default state for any other part", () => {
    const selection = selectionOf(title, "hover")

    expect(selection).toMatchObject({ stateId: undefined })
    expect(selectedState(selection, "cn-card-title").id).toBe("default")
  })
})

describe("selectedState", () => {
  it("is the default state for a component that was just opened", () => {
    const selection = { kind: "component", componentId: "button" } as const

    expect(selectedState(selection, "cn-button").id).toBe("default")
  })
})
