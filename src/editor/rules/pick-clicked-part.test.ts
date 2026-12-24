import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import type { RuleId } from "@/domain/catalog"
import { findPart } from "@/domain/find-part"
import { pickClickedPart } from "./pick-clicked-part"

const LARGE_OUTLINE_BUTTON: ReadonlyArray<RuleId> = [
  "cn-button",
  "cn-button-size-lg",
  "cn-button-variant-outline",
]

const CLOSE_BUTTON: ReadonlyArray<RuleId> = [
  "cn-button",
  "cn-button-size-icon-sm",
  "cn-button-variant-ghost",
  "cn-dialog-close",
]

const TAB_BAR: ReadonlyArray<RuleId> = [
  "cn-tabs-list",
  "cn-tabs-list-variant-line",
]

describe("pickClickedPart", () => {
  it.each([
    ["nothing", null, "cn-button-variant-outline"],
    ["one of its parts", "cn-button-size-lg", "cn-button-size-lg"],
    ["another size", "cn-button-size-xs", "cn-button-size-lg"],
    ["another variant", "cn-button-variant-link", "cn-button-variant-outline"],
    [
      "a variant elsewhere",
      "cn-badge-variant-link",
      "cn-button-variant-outline",
    ],
    ["a part elsewhere", "cn-card-title", "cn-button-variant-outline"],
    // Every button has it, so keeping it would make clicks do nothing.
    ["its base", "cn-button", "cn-button-variant-outline"],
  ] as const)(
    "picks one part of a button when %s is selected",
    (_, selected, expected) => {
      expect(pick([LARGE_OUTLINE_BUTTON], selected)).toBe(expected)
    }
  )

  it.each([
    null,
    "cn-button-variant-ghost",
    "cn-button-size-lg",
    "cn-card",
  ] as const)(
    "picks the close button of a dialog, not Button, when %s is selected",
    (selected) => {
      expect(pick([CLOSE_BUTTON, ["cn-dialog-content"]], selected)).toBe(
        "cn-dialog-close"
      )
    }
  )

  it.each([
    null,
    "cn-tabs-trigger",
    "cn-tabs-list",
    "cn-tabs-list-variant-default",
    "cn-button-size-lg",
  ] as const)(
    "picks the variant of a bar of tabs when %s is selected",
    (selected) => {
      expect(pick([TAB_BAR, ["cn-tabs"]], selected)).toBe(
        "cn-tabs-list-variant-line"
      )
    }
  )

  it("picks the base of an element that has nothing else", () => {
    expect(pick([["cn-card"]], "cn-button-size-lg")).toBe("cn-card")
    expect(pick([["cn-tabs-list"]], "cn-tabs-list")).toBe("cn-tabs-list")
  })

  it("picks from the innermost element", () => {
    expect(pick([["cn-card-title"], ["cn-card-header"], ["cn-card"]])).toBe(
      "cn-card-title"
    )
    expect(pick([LARGE_OUTLINE_BUTTON, ["cn-card"]], "cn-card")).toBe(
      "cn-button-variant-outline"
    )
  })

  it("passes over names without a rule", () => {
    expect(pick([["cn-font-heading"], ["cn-font-heading", "cn-card"]])).toBe(
      "cn-card"
    )
    expect(pick([["cn-font-heading"]])).toBeUndefined()
    expect(pick([])).toBeUndefined()
  })
})

function pick(
  ruleNames: ReadonlyArray<ReadonlyArray<RuleId>>,
  selected: RuleId | null = null
): RuleId | undefined {
  return pickClickedPart(
    currentCatalog,
    ruleNames,
    findPart(currentCatalog, selected)
  )?.part.ruleId
}
