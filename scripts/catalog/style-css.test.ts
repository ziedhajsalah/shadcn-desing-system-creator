import { describe, expect, it } from "vitest"
import { parseStyleRules } from "./style-css"

const parse = (rules: string) =>
  Object.fromEntries(parseStyleRules(`.style-nova { ${rules} }`, "nova"))

describe("parseStyleRules", () => {
  it("reads the class list of each rule", () => {
    expect(
      parse(`
        /* MARK: Card */
        .cn-card { @apply gap-2
            px-4; }
        .cn-card-title { /* note */ @apply text-base; @apply font-medium; }
        .cn-empty {}
      `)
    ).toEqual({
      "cn-card": "gap-2 px-4",
      "cn-card-title": "text-base font-medium",
      "cn-empty": "",
    })
  })

  it.each([
    ["a selector list", ".cn-a, .cn-b { @apply p-1; }"],
    ["a longer selector", ".cn-a:has(> p) { @apply p-1; }"],
    ["another class", ".button { @apply p-1; }"],
    ["a plain declaration", ".cn-a { padding: 4px; }"],
    ["a nested rule", ".cn-a { &:hover { @apply p-1; } }"],
    ["an at-rule", "@media print { .cn-a { @apply p-1; } }"],
    ["a second rule for a name", ".cn-a { @apply p-1; } .cn-a { @apply p-2; }"],
  ])("refuses %s and says where it is", (_, rules) => {
    expect(() => parse(rules)).toThrow(/style-nova\.css:1:\d+: /)
  })

  it("refuses rules outside the style", () => {
    const css = ".style-nova {} .cn-a { @apply p-1; }"
    expect(() => parseStyleRules(css, "nova")).toThrow("single .style-nova")
    expect(() => parseStyleRules(".style-vega {}", "nova")).toThrow()
  })
})
