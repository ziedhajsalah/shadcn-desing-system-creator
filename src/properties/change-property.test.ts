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
