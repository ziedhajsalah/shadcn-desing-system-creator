import { describe, expect, it } from "vitest"
import type { ColorTokenId, RuleId, SharedTokenId } from "@/domain/catalog"
import { formatColor } from "@/domain/color/format-color"
import { createRandom, randomColor } from "@/domain/color/test-colors"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { parseDesign } from "@/domain/parse-design"
import { toRem } from "@/domain/pixels"
import { findTestCatalog, testCatalog } from "@/domain/test-catalog"

const unedited = createDesign(testCatalog, "nova", "Acme")

function read(change: Partial<DesignSystem>) {
  const design = parseDesign({ ...unedited, ...change }, findTestCatalog)
  if (!design.ok) throw new Error(design.error.message)
  return design.value
}

function errorOf(change: Partial<DesignSystem>) {
  const design = parseDesign({ ...unedited, ...change }, findTestCatalog)
  if (design.ok) throw new Error("Expected the design to be rejected.")
  return design.error
}

const withShared = (id: SharedTokenId, value: string) => ({
  tokens: { shared: { [id]: value }, light: {}, dark: {} },
})
const withDark = (id: ColorTokenId, value: string) => ({
  tokens: { shared: {}, light: {}, dark: { [id]: value } },
})
const withRule = (id: RuleId, classes: string) => ({ rules: { [id]: classes } })

describe("a design is written again in our own format:", () => {
  it.each<[string, SharedTokenId, string, string | undefined]>([
    ["a length in px", "radius", "8px", "0.5rem"],
    ["a length with a sign", "radius", " +08.0PX ", "0.5rem"],
    ["no length", "radius", "0", "0rem"],
    ["more than the editor offers", "radius", "100px", "6.25rem"],
    ["the starting length in px", "radius", "10px", undefined],
    ["a font", "font-sans", "Lora, serif", "Lora, serif"],
    ["the starting font for code", "font-mono", "Geist Mono", undefined],
    ["a heading font", "font-heading", "Lora, serif", "Lora, serif"],
    [
      "a shadow",
      "shadow-sm",
      "rgb(255 0 0) 0 0.25rem 4px, inset 1px 1px #0000",
      "0 4px 4px 0 oklch(0.62796 0.25768 29.234), inset 1px 1px 0 0 oklch(0 0 0 / 0%)",
    ],
    ["no shadow", "shadow-sm", "none", "0 0 #0000"],
    [
      "the starting shadow",
      "shadow-sm",
      "0 0.0625rem 2px 0 rgb(0, 0, 0, 5%)",
      undefined,
    ],
  ])("%s", (_case, id, text, value) => {
    expect(read(withShared(id, text)).tokens.shared[id]).toBe(value)
  })

  it.each([
    ["a hex colour", "#ff0000", "oklch(0.62796 0.25768 29.234)"],
    ["a colour in capitals", "RGB(255, 0, 0)", "oklch(0.62796 0.25768 29.234)"],
    ["the starting colour", "oklch(0.1450 0 0 / 100%);", undefined],
  ])("%s", (_case, text, value) => {
    expect(read(withDark("ring", text)).tokens.dark.ring).toBe(value)
  })

  it("a class list", () => {
    const classes = "\n h-8\t[&_svg]:size-4 \u00a0 h-8 "

    expect(read(withRule("cn-button", classes)).rules).toEqual({
      "cn-button": "h-8 [&_svg]:size-4 h-8",
    })
  })

  it("the name", () => {
    expect(read({ name: "  Acme\n UI" }).name).toBe("Acme UI")
  })
})

describe("what the editor writes comes back the same:", () => {
  it("lengths", () => {
    for (let hundredths = 0; hundredths <= 3200; hundredths++) {
      const length = toRem(hundredths / 100)
      const start = testCatalog.styles[0]?.tokens.shared.radius

      expect(read(withShared("radius", length)).tokens.shared.radius).toBe(
        length === start ? undefined : length
      )
    }
  })

  it("colours", () => {
    const random = createRandom()
    for (let run = 0; run < 500; run++) {
      const color = formatColor(randomColor(random))

      expect(read(withDark("ring", color)).tokens.dark.ring).toBe(color)
    }
  })
})

describe("a design is refused for", () => {
  it.each<[string, SharedTokenId, string, string]>([
    [
      "a calculation",
      "radius",
      "calc(1rem + 2px)",
      "Use a length in rem or px",
    ],
    ["a variable", "spacing", "var(--x)", "Use a length in rem or px"],
    ["a length below 0", "radius", "-1px", "from 0 to 100px"],
    ["a length that is too large", "spacing", "101px", "from 0 to 100px"],
    ["a huge number", "radius", `${"9".repeat(400)}px`, "from 0 to 100px"],
    [
      "a font that is not offered",
      "font-sans",
      "Arial",
      "Use one of the fonts",
    ],
    ["a list of fonts", "font-mono", "Lora, serif, x", "Use one of the fonts"],
    [
      "a body font that points to itself",
      "font-sans",
      "var(--font-sans)",
      "Use one of the fonts",
    ],
    ["a variable for a shadow", "shadow-sm", "0 0 var(--x)", "is not a colour"],
    ["an endless shadow", "shadow-xl", "0 0 red,".repeat(1000), "too long"],
  ])("%s", (_case, id, text, message) => {
    const error = errorOf(withShared(id, text))

    expect(error.code).toBe("invalid-value")
    expect(error.message).toContain(
      `The shared theme variable "${id}" cannot be`
    )
    expect(error.message).toContain(message)
    expect(error.message.length).toBeLessThan(400)
  })

  it("a colour, and says which one", () => {
    expect(errorOf(withDark("ring", "red; }"))).toEqual({
      code: "invalid-value",
      message:
        `The dark theme variable "ring" cannot be "red; }". "red; }" is not a ` +
        `colour this app can read. Use a hex code, oklch(), rgb() or hsl().`,
    })
  })

  it("a class, and says in which part", () => {
    const rule = withRule("cn-button-size-default", "h-8 h-9; h-10")

    expect(errorOf(rule)).toEqual({
      code: "invalid-value",
      message: `Button, Size default: "h-9;" has ";" in it, which a class cannot have.`,
    })
  })

  it("an invisible character, and shows it", () => {
    expect(
      errorOf(withRule("cn-card", "h-8\u202e\u009b31m\u2028")).message
    ).toBe(
      String.raw`Card, Card: "h-8\u{202e}\u{9b}31m" has an invisible character in it, which a class cannot have.`
    )
  })

  it("a name, and quotes it", () => {
    expect(errorOf({ name: `"Acme"` })).toEqual({
      code: "invalid-value",
      message: expect.stringContaining(
        String.raw`The name "\"Acme\"" cannot be used. A name cannot have " in it.`
      ),
    })
  })
})
