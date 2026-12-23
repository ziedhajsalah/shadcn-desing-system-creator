import { describe, expect, it } from "vitest"
import { changeProperty, isSameValue } from "./change-property"
import { PROPERTIES } from "./property-groups"
import { inDark } from "./property-adapter"
import { statesOf } from "./states"
import { TEST_RULES } from "./test-rules"
import { height } from "./height"
import { radius } from "./radius"

const DEFAULT = statesOf("cn-button")[0]

describe("changeProperty", () => {
  it("writes a value that differs from the start", () => {
    const changed = changeProperty(height, "h-8 px-2", "h-8 px-2", DEFAULT, {
      amount: 11,
      unit: "spacing",
    })

    expect(changed).toBe("h-11 px-2")
  })

  it("brings a removed class back to its place", () => {
    const start = "flex h-8 px-2"
    const removed = changeProperty(height, start, start, DEFAULT, null)

    expect(removed).toBe("flex px-2")
    expect(
      changeProperty(height, removed, start, DEFAULT, {
        amount: 8,
        unit: "spacing",
      })
    ).toBe(start)
  })

  it("brings back a value that no control can show", () => {
    const start = "rounded-[min(var(--radius-md),10px)] h-6"
    const custom = radius.read(start, DEFAULT)
    const changed = changeProperty(radius, start, start, DEFAULT, {
      step: "full",
    })

    expect(changed).not.toBe(start)
    expect(changeProperty(radius, changed, start, DEFAULT, custom)).toBe(start)
  })

  it.each([
    ["size-8", "size-11"],
    ["p-1 size-8 m-1", "p-1 m-1"],
    // Someone gave it a height in "Other classes".
    ["size-8", "size-8 h-9"],
  ])("brings back %j from %j", (start, changed) => {
    const value = height.read(start, DEFAULT)

    expect(changeProperty(height, changed, start, DEFAULT, value)).toBe(start)
  })

  it("keeps a width that someone gave a square", () => {
    const value = height.read("size-8", DEFAULT)

    for (const changed of ["size-11 w-10", "w-10"]) {
      const back = changeProperty(height, changed, "size-8", DEFAULT, value)
      expect(back).toBe("size-8 w-10")
    }
  })

  it("keeps what was changed elsewhere in the list", () => {
    const start = "h-8 px-2"

    expect(
      changeProperty(height, "h-11 px-4 foo", start, DEFAULT, {
        amount: 8,
        unit: "spacing",
      })
    ).toBe("h-8 px-4 foo")
  })

  it("returns every rule to its first letter", () => {
    for (const { ruleId, classes } of TEST_RULES) {
      for (const state of statesOf(ruleId).flatMap((one) => [
        one,
        inDark(one),
      ])) {
        for (const property of PROPERTIES) {
          const start = property.read(classes, state)
          const removed = changeProperty(
            property as never,
            classes,
            classes,
            state,
            null
          )
          const back = changeProperty(
            property as never,
            removed,
            classes,
            state,
            start as never
          )

          expect(back, `${ruleId} ${property.id}`).toBe(classes)
        }
      }
    }
  })
})

describe("isSameValue", () => {
  it.each([
    [null, null, true],
    [{ step: "full" }, { step: "full" }, true],
    [{ step: "full" }, { step: "none" }, false],
    [null, { pixels: 0 }, false],
  ])("compares %j with %j", (a, b, same) => {
    expect(isSameValue(a, b)).toBe(same)
  })
})
