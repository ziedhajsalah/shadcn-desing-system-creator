import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { longestRule } from "./longest-rule"

const unedited = createDesign(currentCatalog, "nova", "Test")

describe("longestRule", () => {
  it("finds the changed rule with the most characters", () => {
    const rules = {
      "cn-button": "h-9",
      "cn-card": "rounded-lg p-4",
      "cn-input": "h-9 px-3",
    }
    expect(longestRule({ ...unedited, rules })).toBe("cn-card")
  })

  it("is null when no rule changed", () => {
    expect(longestRule(unedited)).toBeNull()
  })
})
