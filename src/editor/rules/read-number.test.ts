import { describe, expect, it } from "vitest"
import { readLetterSpacing, readPercent, readPixels } from "./read-number"

const SIZES = { min: 0, max: 999, step: 1 }
const SPACING = { min: -20, max: 50, step: 0.5 }
const OPACITY = { min: 0, max: 100, step: 1 }

describe("readPixels", () => {
  it.each([
    ["44", 44],
    ["44px", 44],
    [" 44 px ", 44],
    ["1.5rem", 24],
    ["4.5", 4.5],
    ["0", 0],
    ["35.8412", 35.84],
  ])("reads %j", (text, pixels) => {
    expect(readPixels(text, SIZES)).toEqual({ ok: true, value: pixels })
  })

  it("reads an empty field as no value", () => {
    expect(readPixels("  ", SIZES)).toEqual({ ok: true, value: null })
  })

  it.each(["large", "44em", "4 4", "calc(1rem + 2px)", "4,5", "px"])(
    "refuses %j",
    (text) => {
      expect(readPixels(text, SIZES)).toEqual({
        ok: false,
        error: { message: "Use a number, such as 44 or 1.5rem." },
      })
    }
  )

  it.each(["-4", "1000"])("refuses %j, which is out of range", (text) => {
    expect(readPixels(text, SIZES)).toEqual({
      ok: false,
      error: { message: "Use a number from 0 to 999." },
    })
  })
})

describe("readPercent", () => {
  it.each([
    ["50", 50],
    ["12.5 %", 12.5],
    ["0", 0],
  ])("reads %j", (text, percent) => {
    expect(readPercent(text, OPACITY)).toEqual({ ok: true, value: percent })
  })

  it.each([
    ["half", "Use a number, such as 50 or 50%."],
    ["0.5em", "Use a number, such as 50 or 50%."],
    ["101", "Use a number from 0 to 100."],
  ])("refuses %j", (text, message) => {
    expect(readPercent(text, OPACITY)).toEqual({
      ok: false,
      error: { message },
    })
  })
})

describe("readLetterSpacing", () => {
  it.each([
    ["-2.5", -2.5],
    ["5%", 5],
    ["5 %", 5],
    ["0.05em", 5],
    ["-.025em", -2.5],
  ])("reads %j", (text, percent) => {
    expect(readLetterSpacing(text, SPACING)).toEqual({
      ok: true,
      value: percent,
    })
  })

  it.each(["wide", "2px", "-"])("refuses %j", (text) => {
    expect(readLetterSpacing(text, SPACING).ok).toBe(false)
  })
})
