import { describe, expect, it } from "vitest"
import { describeReading } from "./describe-reading"

describe("describeReading", () => {
  it("needs no words for a value that the control shows", () => {
    expect(
      describeReading({ value: 32, inherited: null, isChanged: false })
    ).toEqual({ short: "", long: "" })
  })

  it("names a value that no control can show", () => {
    const { short, long } = describeReading({
      value: { custom: "px-(--gutter)" },
      inherited: null,
      isChanged: false,
    })

    expect(short).toBe("Custom")
    expect(long).toContain("px-(--gutter)")
  })

  it("says that a value follows the card, also for a small one", () => {
    const value = { custom: "px-(--card-spacing)" }

    for (const reading of [
      { value, inherited: null },
      { value: null, inherited: { value, from: "default" } },
    ] as const) {
      const words = describeReading({ ...reading, isChanged: false })
      expect(words.short).toBe("Spacing")
      expect(words.long).toMatch(/^Follows the spacing of the card/)
    }
  })

  it.each([
    ["default", "Default"],
    ["light", "Light"],
    ["base", "Base"],
  ] as const)("says that a value is from %s", (from, short) => {
    const words = describeReading({
      value: null,
      inherited: { value: 32, from },
      isChanged: false,
    })

    expect(words.short).toBe(short)
    expect(words.long).toMatch(/^Not set/)
  })

  it("does not guess where a value comes from", () => {
    expect(
      describeReading({ value: null, inherited: null, isChanged: true }).short
    ).toBe("Not set")
  })
})
