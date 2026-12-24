import { describe, expect, it } from "vitest"
import type { RuleId } from "../../src/domain/catalog"
import { liftLooks } from "./lift-looks"

function lift(source: string, rules: Record<RuleId, string> = {}) {
  const result = liftLooks(
    "test.tsx",
    source,
    new Map(Object.entries(rules) as Array<[RuleId, string]>)
  )
  return { ...result, rules: Object.fromEntries(result.rules) }
}

describe("liftLooks", () => {
  it("moves looks into the rule and leaves layout behind", () => {
    const { source, rules, moved } = lift(
      `<A className="cn-a flex bg-muted items-center disabled:opacity-50" />`,
      { "cn-a": "p-2" }
    )
    expect(source).toBe(`<A className="cn-a flex items-center" />`)
    expect(rules).toEqual({ "cn-a": "p-2 bg-muted disabled:opacity-50" })
    expect(moved).toEqual(["bg-muted", "disabled:opacity-50"])
  })

  it("lets a hard-coded class beat the rule's, as shadcn's merge does", () => {
    const { rules } = lift(`<A className="cn-a h-9 dark:bg-muted" />`, {
      "cn-a": "h-8 bg-card dark:bg-card",
    })
    expect(rules).toEqual({ "cn-a": "bg-card h-9 dark:bg-muted" })
  })

  it("creates a rule that the style does not have", () => {
    const { source, rules } = lift(
      `cva("cn-a", { variants: { variant: { line: "cn-a-line gap-1" } } })`,
      { "cn-a": "p-2" }
    )
    expect(source).toContain(`line: "cn-a-line"`)
    expect(rules).toEqual({ "cn-a": "p-2", "cn-a-line": "gap-1" })
  })

  it("gathers looks from every string of one cn() call", () => {
    const { source, rules } = lift(
      `<A className={cn("cn-a bg-muted", "hover:bg-card", "flex bg-card", className)} />`,
      { "cn-a": "p-2" }
    )
    expect(source).toBe(`<A className={cn("cn-a", "flex", className)} />`)
    expect(rules).toEqual({ "cn-a": "p-2 hover:bg-card bg-card" })
  })

  it("keeps rules in source order, whatever the style's order is", () => {
    const { rules } = lift(`<A className="cn-a"><B className="cn-b" /></A>`, {
      "cn-b": "p-1",
      "cn-a": "p-2",
    })
    expect(Object.keys(rules)).toEqual(["cn-a", "cn-b"])
  })

  it.each([
    [
      "a look with no rule to go to",
      `<A className="flex bg-muted" />`,
      `expected one rule to move "bg-muted" to, found 0`,
    ],
    [
      "a look with two rules to go to",
      `<A className="cn-a cn-b bg-muted" />`,
      `expected one rule to move "bg-muted" to, found 2`,
    ],
    [
      "a class it does not know",
      `<A className="cn-a backdrop-blur-xs" />`,
      `cannot tell if "backdrop-blur-xs" is a look or layout`,
    ],
    [
      "a name with no rule",
      `<A className="cn-c flex" />`,
      "the style has no rule for cn-c",
    ],
    [
      "a rule shared by two elements",
      `<A className="cn-a"><B className="cn-a" /></A>`,
      "cn-a is used in two places",
    ],
  ])("refuses %s", (_, source, message) => {
    expect(() => lift(source, { "cn-a": "p-2", "cn-b": "p-1" })).toThrow(
      `test.tsx: ${message}`
    )
  })
})
