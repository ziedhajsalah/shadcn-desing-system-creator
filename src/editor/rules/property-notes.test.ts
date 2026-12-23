import { describe, expect, it } from "vitest"
import { borderWidth } from "@/properties/border-width"
import { height } from "@/properties/height"
import { horizontalPadding } from "@/properties/horizontal-padding"
import { statesOf } from "@/properties/states"
import { findNote } from "./property-notes"

const states = statesOf("cn-button")
const [usual] = states
const hover = states.find(({ id }) => id === "hover") ?? usual

describe("findNote", () => {
  it("says that a side with an icon has a padding of its own", () => {
    const withIcon = "px-2.5 has-data-[icon=inline-end]:pr-2"

    expect(findNote(horizontalPadding, withIcon, usual)).toMatch(/icon/)
    expect(findNote(horizontalPadding, withIcon, hover)).toBeNull()
    expect(findNote(height, withIcon, usual)).toBeNull()
    expect(findNote(horizontalPadding, "px-2.5", usual)).toBeNull()
  })

  it("says that a line around a part can be a ring", () => {
    expect(findNote(borderWidth, "ring-1", usual)).toMatch(/ring/)
    expect(findNote(borderWidth, "border ring-1", usual)).toBeNull()
    expect(findNote(borderWidth, "h-8", usual)).toBeNull()
    expect(findNote(borderWidth, "hover:ring-1", hover)).toBeNull()
  })
})
