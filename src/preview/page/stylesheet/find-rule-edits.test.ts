import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { compileCss } from "@/preview/compiler/compile-css"
import type { CompileInput } from "@/preview/compiler/compile-input"
import { findRuleEdits } from "./find-rule-edits"
import type { RuleEdit } from "./find-rule-edits"
import { splitRules } from "./split-rules"
import type { CssRule } from "./split-rules"

const A = ".a { top: 0; }"
const B = ".b { top: 0; }"
const C = ".c { top: 0; }"
const D = ".d { top: 0; }"
const hover = (...rules: ReadonlyArray<string>) =>
  `@media (hover: hover) { ${rules.join(" ")} }`
const touch = (...rules: ReadonlyArray<string>) =>
  `@media not (hover: hover) { ${rules.join(" ")} }`

describe("findRuleEdits", () => {
  it("finds nothing to do when all rules are the same", () => {
    expect(findEdits([A, hover(B, C)], [A, hover(B, C)])).toEqual([])
  })

  it("puts a new rule in its place", () => {
    expect(findEdits([A, C], [A, B, C])).toEqual([
      { type: "insert", at: 1, text: B },
    ])
  })

  it("removes a rule that is gone", () => {
    expect(findEdits([A, B, C], [A, C])).toEqual([{ type: "remove", at: 1 }])
  })

  it("changes only what differs inside a group", () => {
    expect(
      findEdits([A, hover(B, D), touch(B)], [A, hover(B, C, D), touch(B)])
    ).toEqual([
      {
        type: "inside",
        at: 1,
        edits: [{ type: "insert", at: 1, text: C }],
      },
    ])
  })

  it("does not turn a group into another one", () => {
    const edits = findEdits([hover(A), D], [touch(A), D])

    expect(edits).toEqual([
      { type: "insert", at: 0, text: touch(A) },
      { type: "remove", at: 1 },
    ])
  })

  // Tailwind writes such a group for each class with a colour that is mixed.
  it("leaves a group alone when one with the same condition comes first", () => {
    expect(findEdits([hover(B)], [hover(A), hover(B)])).toEqual([
      { type: "insert", at: 0, text: hover(A) },
    ])
  })

  it.each([
    ["everything is new", [], [A, hover(B)]],
    ["everything is gone", [A, hover(B)], []],
    ["everything is different", [A, hover(B)], [C, touch(D)]],
    ["rules have changed places", [A, B, C, D], [D, B, A, C]],
    ["a rule is there twice", [A, B], [A, A, B]],
    ["a rule is no longer there twice", [A, B, A, A], [A, B]],
    ["a new rule comes before a group that changes", [hover(B)], [A, hover(C)]],
    [
      "a group goes, and one like it stays",
      [hover(A), B, hover(C)],
      [B, hover(C)],
    ],
    ["a group changes and goes to another place", [hover(A), B], [B, hover(C)]],
  ])("gives the wanted rules when %s", (_, shown, wanted) => {
    expectWanted(shown.join("\n"), wanted.join("\n"))
  })
})

describe("findRuleEdits, with what Tailwind writes", () => {
  const rules = currentCatalog.styles[0]?.rules ?? {}
  const button = (classes: string): CompileInput["rules"] => ({
    ...rules,
    "cn-button": `${rules["cn-button"]} ${classes}`,
  })
  const shadow = { "shadow-md": "0 1px 2px red" }

  it("gives the wanted rules after each of many edits", async () => {
    // Tailwind starts again when there are too many old classes. All of those go
    // away then.
    const manyClasses = Array.from({ length: 600 }, (_, px) => `h-[${px}px]`)
    const steps: ReadonlyArray<CompileInput> = [
      { tokens: {}, rules },
      { tokens: {}, rules: button("h-[41px]") },
      { tokens: {}, rules: button("h-[42px] hover:h-[43px]") },
      { tokens: {}, rules: button("h-[41px]") },
      // Registers variables that no class has used before.
      { tokens: {}, rules: button("skew-x-3 snap-x snap-mandatory") },
      { tokens: shadow, rules: button("skew-x-3") },
      { tokens: shadow, rules: button("skew-x-3 shadow-md/50") },
      { tokens: {}, rules },
      { tokens: {}, rules: button(manyClasses.join(" ")) },
      { tokens: {}, rules: button(`dark:hover:h-1 content-["}{;"]`) },
      { tokens: {}, rules },
    ]
    const texts: Array<string> = []
    for (const step of steps) texts.push(await compile(step))

    expect(new Set(texts).size).toBeGreaterThan(7)
    texts.forEach((css, at) => expectWanted(texts[at - 1] ?? "", css))
  })

  // This is what makes an edit fast: the browser styles the elements again that
  // the changed rules apply to.
  it.each([
    ["a height", "h-[51px]", 1],
    // Tailwind has a variable for this size, which nothing else uses.
    ["a size of the theme", "text-7xl", 1],
    // One for a real mouse, and one for the samples on a device without one.
    ["a height for hover", "hover:h-[52px]", 2],
  ])("changes few rules for %s", async (_, classes, count) => {
    const before = await compile({ tokens: {}, rules })
    const after = await compile({ tokens: {}, rules: button(classes) })

    expect(countEdits(findEdits([before], [after]))).toBe(count)
  })

  it("changes only the class of a shadow when that changes", async () => {
    const before = await compile({ tokens: shadow, rules })
    const other = { "shadow-md": "0 1px 3px red" }
    const after = await compile({ tokens: other, rules })

    expect(countEdits(findEdits([before], [after]))).toBe(2)
  })
})

function findEdits(
  shown: ReadonlyArray<string>,
  wanted: ReadonlyArray<string>
): ReadonlyArray<RuleEdit> {
  return findRuleEdits(
    splitRules(shown.join("\n")),
    splitRules(wanted.join("\n"))
  )
}

function expectWanted(shownCss: string, wantedCss: string) {
  const shown = splitRules(shownCss)
  const wanted = splitRules(wantedCss)

  expect(toTexts(makeEdits(shown, findRuleEdits(shown, wanted)))).toEqual(
    toTexts(wanted)
  )
}

/** Does what `live-stylesheet.ts` does in the browser. */
function makeEdits(
  rules: ReadonlyArray<CssRule>,
  edits: ReadonlyArray<RuleEdit>
): ReadonlyArray<CssRule> {
  const result = [...rules]
  for (const edit of edits) {
    if (edit.type === "insert") {
      expect(edit.at).toBeLessThanOrEqual(result.length)
      result.splice(edit.at, 0, ...splitRules(edit.text))
      continue
    }
    const [old] = result.splice(edit.at, 1)
    if (!old) throw new Error(`There is no rule at ${edit.at}.`)
    if (edit.type === "remove") continue
    if (!old.group) throw new Error(`There is no group at ${edit.at}.`)

    const { condition, rules: inside } = old.group
    const group = { condition, rules: makeEdits(inside, edit.edits) }
    result.splice(edit.at, 0, { text: "", group })
  }
  return result
}

/** Each rule on a line of its own, and those in a group with spaces before. */
function toTexts(rules: ReadonlyArray<CssRule>): ReadonlyArray<string> {
  return rules.flatMap(({ text, group }) =>
    group
      ? [
          `${group.condition} {`,
          ...toTexts(group.rules).map((inside) => `  ${inside}`),
          "}",
        ]
      : [text]
  )
}

function countEdits(edits: ReadonlyArray<RuleEdit>): number {
  return edits
    .map((edit) => (edit.type === "inside" ? countEdits(edit.edits) : 1))
    .reduce((sum, count) => sum + count, 0)
}

async function compile(input: CompileInput): Promise<string> {
  const result = await compileCss(input)
  if (!result.ok) throw new Error(result.error.message)
  return result.value.css
}
