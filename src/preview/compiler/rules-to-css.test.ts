import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { findRuleUsing, rulesToCss } from "./rules-to-css"

describe("rulesToCss", () => {
  it("writes each rule into the components layer, in order", () => {
    const css = rulesToCss({
      "cn-button": "rounded-lg border",
      "cn-button-size-lg": "h-9",
    })

    expect(css).toEqual({
      ok: true,
      value: [
        "@layer components {",
        ".cn-button { @apply rounded-lg border ; }",
        ".cn-button-size-lg { @apply h-9 ; }",
        "}",
      ].join("\n"),
    })
  })

  it.each([
    ["text-[0.8rem]", true],
    ["text-lg/6", true],
    ["text-primary", false],
    ["leading-none", false],
  ])("undoes an earlier line height for %s: %s", (className, isUndone) => {
    const css = rulesToCss({ "cn-button": className })

    expect(css.ok && css.value.includes("line-height: revert-layer")).toBe(
      isUndone
    )
  })

  it("keeps the last of two classes that set the same thing", () => {
    expect(rulesToCss({ "cn-button": "px-4 h-8 px-2" })).toMatchObject({
      value: expect.stringContaining("@apply h-8 px-2 ;"),
    })
  })

  it("leaves out a rule without classes, which @apply does not accept", () => {
    const css = rulesToCss({ "cn-button": " \n ", "cn-badge": "h-5" })

    expect(css).toEqual({
      ok: true,
      value: "@layer components {\n.cn-badge { @apply h-5 ; }\n}",
    })
  })

  it.each(currentCatalog.styles)(
    "accepts every rule of $label",
    ({ rules }) => {
      expect(rulesToCss(rules).ok).toBe(true)
    }
  )

  it.each([
    "bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
    "[&_svg:not([class*='size-'])]:size-4",
    "before:content-['};/*']",
    String.raw`before:content-['\'']`,
  ])("accepts %s", (className) => {
    expect(rulesToCss({ "cn-button": className }).ok).toBe(true)
  })

  it.each([
    "h-8;",
    "}",
    "{color:red}",
    "h-8/*",
    "*/",
    "h-[calc(100%",
    "w-[2px)]",
    ")",
    "content-['",
    `"`,
  ])("refuses %s, which would not stay in its rule", (className) => {
    const css = rulesToCss({
      "cn-button": "h-8",
      "cn-badge": `h-5 ${className} px-2`,
    })

    expect(css).toMatchObject({
      ok: false,
      error: {
        ruleId: "cn-badge",
        message: expect.stringContaining("is not a complete class"),
      },
    })
  })

  it("refuses a name that Tailwind would leave out without an error", () => {
    expect(rulesToCss({ "cn-button": "--my-mixin" })).toEqual({
      ok: false,
      error: {
        ruleId: "cn-button",
        message: `Tailwind does not know the class "--my-mixin".`,
      },
    })
  })
})

describe("findRuleUsing", () => {
  const rules = { "cn-button": "h-10", "cn-badge": "h-1 px-2" }

  it("finds the rule with exactly that class", () => {
    expect(findRuleUsing("h-1", rules)).toBe("cn-badge")
    expect(findRuleUsing("px", rules)).toBeNull()
  })
})
