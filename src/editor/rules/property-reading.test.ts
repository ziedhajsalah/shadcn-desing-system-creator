import { describe, expect, it } from "vitest"
import { height } from "@/properties/height"
import { statesOf } from "@/properties/states"
import { readProperty } from "./property-reading"

const states = statesOf("cn-button")
const [usual] = states
const hover = states.find(({ id }) => id === "hover") ?? usual

function read(own: string, start: string, state = usual) {
  const classes = { own, base: "h-4", varying: [] }
  return readProperty(height, classes, start, state)
}

describe("readProperty", () => {
  it("shows the value of the rule, and nothing else beside it", () => {
    const { value, inherited, isChanged } = read("h-8", "h-8")

    expect(value).not.toBeNull()
    expect(inherited).toBeNull()
    expect(isChanged).toBe(false)
  })

  it("shows where the look comes from without a value", () => {
    expect(read("h-8", "h-8", hover).inherited?.from).toBe("default")
    expect(read("", "").inherited?.from).toBe("base")
  })

  it.each([
    ["another value", "h-9", "h-8", true],
    ["a new value", "h-9", "", true],
    ["a removed value", "", "h-8", true],
    ["another state", "h-8 hover:h-9", "h-8", false],
  ])("compares with the start: %s", (_, own, start, isChanged) => {
    expect(read(own, start).isChanged).toBe(isChanged)
  })
})
