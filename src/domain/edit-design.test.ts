import { describe, expect, it } from "vitest"
import { createDesign } from "@/domain/create-design"
import {
  hasRuleEdits,
  hasTokenEdits,
  resetRules,
  resetTokens,
  setColorToken,
  setRule,
  setSharedToken,
} from "@/domain/edit-design"
import { testCatalog } from "@/domain/test-catalog"

const unedited = createDesign(testCatalog, "nova", "Acme")
const edited = [
  setSharedToken("radius", "1rem"),
  setSharedToken("spacing", "0.3rem"),
  setColorToken("light", "primary", "red"),
  setColorToken("dark", "primary", "blue"),
  setColorToken("dark", "ring", "green"),
  setRule("cn-button", "rounded-none"),
  setRule("cn-card", "p-2"),
].reduce((design, change) => change(design), unedited)

it("sets values and keeps the others", () => {
  expect(edited).toEqual({
    ...unedited,
    tokens: {
      shared: { radius: "1rem", spacing: "0.3rem" },
      light: { primary: "red" },
      dark: { primary: "blue", ring: "green" },
    },
    rules: { "cn-button": "rounded-none", "cn-card": "p-2" },
  })
  expect(unedited.tokens.shared).toEqual({})
})

describe("reset", () => {
  it("removes the edits of the given variables, a colour in both schemes", () => {
    expect(resetTokens(["radius", "primary"])(edited)).toEqual({
      ...edited,
      tokens: {
        shared: { spacing: "0.3rem" },
        light: {},
        dark: { ring: "green" },
      },
    })
  })

  it("removes the edits of the given rules", () => {
    expect(resetRules(["cn-button"])(edited)).toEqual({
      ...edited,
      rules: { "cn-card": "p-2" },
    })
  })
})

describe("has edits", () => {
  it.each([
    [["radius"], true],
    [["primary"], true],
    [["ring"], true],
    [["font-sans", "ring"], true],
    [["font-sans", "accent"], false],
    [[], false],
  ] as const)("in the variables %j: %s", (ids, expected) => {
    expect(hasTokenEdits(edited, ids)).toBe(expected)
  })

  it("in the rules", () => {
    expect(hasRuleEdits(edited, ["cn-button"])).toBe(true)
    expect(hasRuleEdits(edited, ["cn-button-size-default"])).toBe(false)
  })
})
