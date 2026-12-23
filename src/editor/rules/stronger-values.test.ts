import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import type { RuleId } from "@/domain/catalog"
import { backgroundColor } from "@/properties/background-color"
import { fontSize } from "@/properties/font-size"
import { gap } from "@/properties/gap"
import { height } from "@/properties/height"
import type { AnyProperty } from "@/properties/property-groups"
import { radius } from "@/properties/radius"
import { ringColor } from "@/properties/ring-color"
import { statesOf } from "@/properties/states"
import { TEST_RULES } from "@/properties/test-rules"
import { elementRulesOf } from "./element-rules"
import { findPart } from "@/domain/find-part"
import { describeStrongerValues } from "./stronger-values"

const [usual, ...others] = statesOf("cn-button")
const focus = others.find(({ id }) => id === "focus") ?? usual

function classesOf(ruleId: RuleId) {
  return TEST_RULES.find((rule) => rule.ruleId === ruleId)?.classes ?? ""
}

function describeFor(
  ruleId: RuleId,
  property: AnyProperty,
  classes = classesOf(ruleId),
  state = usual
) {
  const { component, part } = findPart(currentCatalog, ruleId)!
  const { strongerParts } = elementRulesOf(component.parts, part)
  return describeStrongerValues(
    property,
    classes,
    strongerParts,
    classesOf,
    state
  )
}

describe("describeStrongerValues", () => {
  it("names the sizes that do not change with the base", () => {
    expect(describeFor("cn-button", radius)).toBe(
      "Sizes xs, sm, icon xs and icon sm set their own."
    )
    expect(describeFor("cn-button", fontSize)).toBe(
      "Sizes xs and sm set their own."
    )
  })

  it("says when all of them do, also before there is a value", () => {
    for (const classes of ["h-11", "px-2"]) {
      expect(describeFor("cn-button", height, classes)).toBe(
        "Each size sets its own."
      )
    }
    // A part can have variants too, not only the base of a component.
    expect(describeFor("cn-tabs-list", backgroundColor)).toBe(
      "Each variant sets its own."
    )
  })

  it("only looks at the selected state", () => {
    expect(describeFor("cn-button", ringColor, undefined, focus)).toBe(
      "Variant destructive sets its own."
    )
    expect(describeFor("cn-button", radius, "rounded-full", focus)).toBeNull()
  })

  it("says nothing about some of them while there is no value", () => {
    expect(describeFor("cn-button", backgroundColor)).toBeNull()
    expect(describeFor("cn-button", backgroundColor, "bg-input")).toBe(
      "Variants default, outline, secondary and destructive set their own."
    )
  })

  it("knows that a size wins over a variant, and nothing over a size", () => {
    expect(describeFor("cn-button-variant-outline", gap, "gap-4")).toMatch(
      /^Sizes default, xs, sm and lg /
    )
    expect(
      describeFor("cn-button-size-lg", backgroundColor, "bg-input")
    ).toBeNull()
  })
})
