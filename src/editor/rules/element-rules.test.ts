import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import type { RuleId } from "@/domain/catalog"
import { elementRulesOf } from "./element-rules"
import { findPart } from "./find-part"

function rulesOf(ruleId: RuleId) {
  const { component, part } = findPart(currentCatalog, ruleId)!
  return elementRulesOf(component.parts, part)
}

describe("elementRulesOf", () => {
  it("gives a variant the base and the sizes", () => {
    const { baseId, varyingIds } = rulesOf("cn-button-variant-outline")

    expect(baseId).toBe("cn-button")
    expect(varyingIds).toHaveLength(8)
    expect(varyingIds).toContain("cn-button-size-lg")
  })

  it("gives a base its variants and sizes", () => {
    const { baseId, varyingIds } = rulesOf("cn-button")

    expect(baseId).toBeNull()
    expect(varyingIds).toHaveLength(14)
  })

  it("knows the variants of a part", () => {
    expect(rulesOf("cn-tabs-list-variant-line")).toEqual({
      baseId: "cn-tabs-list",
      varyingIds: [],
    })
  })

  it("leaves the other parts out", () => {
    expect(rulesOf("cn-card-header")).toEqual({ baseId: null, varyingIds: [] })
  })
})
