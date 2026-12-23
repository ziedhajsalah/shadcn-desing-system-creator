import { describe, expect, it } from "vitest"
import { height } from "./height"
import { readInherited } from "./inherited-value"
import { inDark } from "./property-adapter"
import { statesOf } from "./states"

const states = statesOf("cn-button")
const DEFAULT = states.find(({ id }) => id === "default")!
const HOVER = states.find(({ id }) => id === "hover")!

const alone = (own: string) => ({ own, base: null, varying: [] })
const spacing = (amount: number) => ({ amount, unit: "spacing" })

describe("readInherited", () => {
  it("knows nothing where the browser decides", () => {
    expect(readInherited(height, alone("px-2"), DEFAULT)).toBeNull()
  })

  it("shows the default value in another state", () => {
    expect(readInherited(height, alone("h-8"), HOVER)).toEqual({
      value: spacing(8),
      from: "default",
    })
  })

  it("shows the light value in dark mode", () => {
    expect(readInherited(height, alone("h-8"), inDark(DEFAULT))).toEqual({
      value: spacing(8),
      from: "light",
    })
  })

  it("shows what the base has", () => {
    expect(
      readInherited(height, { own: "px-2", base: "h-9", varying: [] }, DEFAULT)
    ).toEqual({ value: spacing(9), from: "base" })
  })

  it("prefers the own default value to the base", () => {
    expect(
      readInherited(height, { own: "h-8", base: "h-9", varying: [] }, HOVER)
    ).toEqual({ value: spacing(8), from: "default" })
  })

  it("does not guess when a size decides", () => {
    expect(
      readInherited(
        height,
        { own: "px-2", base: "h-9", varying: ["h-6", "h-10"] },
        DEFAULT
      )
    ).toBeNull()
  })
})
