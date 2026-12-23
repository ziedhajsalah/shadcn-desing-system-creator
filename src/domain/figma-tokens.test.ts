import { describe, expect, it } from "vitest"
import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import type { Catalog, SharedTokenId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { figmaTokens } from "@/domain/figma-tokens"
import { SAME_AS_BODY } from "@/domain/font-choice"
import { testCatalog } from "@/domain/test-catalog"

const LORA = "Lora, serif"
const unedited = createDesign(testCatalog, "nova", "Test")

describe("figmaTokens", () => {
  const edited: DesignSystem = {
    ...unedited,
    tokens: {
      shared: { radius: "1rem", "font-mono": LORA },
      light: { primary: "#ff0000" },
      dark: { primary: "#0000ff", border: "rgb(255 255 255 / 0.25)" },
    },
  }

  it("has a file for light and one for dark, named after their mode", () => {
    const { files } = figmaTokens(edited, testCatalog)

    expect(files.map(({ name }) => name)).toEqual([
      "Light.tokens.json",
      "Dark.tokens.json",
    ])
    expect(readFiles(edited).map(({ $extensions }) => $extensions)).toEqual([
      { "com.figma.modeName": "Light" },
      { "com.figma.modeName": "Dark" },
    ])
  })

  // Figma makes no variable of a token that only one file has, or that has
  // another type in the other file.
  it("has the same variables with the same types in both files", () => {
    const [light, dark] = readFiles(edited).map(readVariables)
    const typesOf = (variables: typeof light) =>
      Object.entries(variables ?? {}).map(([name, { $type }]) => [name, $type])

    expect(typesOf(light)).toEqual([
      ...COLOR_TOKEN_IDS.map((id) => [`color/${id}`, "color"]),
      ["radius", "dimension"],
      ["spacing", "dimension"],
      ["font/sans", "fontFamily"],
      ["font/heading", "fontFamily"],
      ["font/mono", "fontFamily"],
    ])
    expect(typesOf(dark)).toEqual(typesOf(light))
  })

  it("has the colours of each mode", () => {
    const [light, dark] = readFiles(edited).map(readVariables)

    expect(light?.["color/primary"]?.$value).toMatchObject({ hex: "#ff0000" })
    expect(dark?.["color/primary"]?.$value).toMatchObject({ hex: "#0000ff" })
    expect(light?.["color/border"]?.$value).toMatchObject({
      hex: "#ffffff",
      alpha: 1,
    })
    expect(dark?.["color/border"]?.$value).toMatchObject({
      hex: "#ffffff",
      alpha: 0.25,
    })
  })

  it("has the other values in both files", () => {
    for (const variables of readFiles(edited).map(readVariables)) {
      expect(variables.radius?.$value).toEqual({ value: 16, unit: "px" })
      expect(variables.spacing?.$value).toEqual({ value: 4, unit: "px" })
      expect(variables["font/mono"]?.$value).toBe("Lora")
    }
  })

  it.each([
    ["follows the body font", SAME_AS_BODY, "Lora"],
    ["has a font of its own", "Geist", "Geist"],
  ])("names the font of a heading that %s", (_, heading, name) => {
    const design = withShared({ "font-sans": LORA, "font-heading": heading })

    for (const variables of readFiles(design).map(readVariables)) {
      expect(variables["font/sans"]?.$value).toBe("Lora")
      expect(variables["font/heading"]?.$value).toBe(name)
    }
  })

  it("leaves out a font that is a list of system fonts, and says so", () => {
    const { leftOut } = figmaTokens(unedited, testCatalog)

    expect(leftOut).toEqual(["font-mono"])
    for (const variables of readFiles(unedited).map(readVariables)) {
      expect(variables).not.toHaveProperty(["font/mono"])
    }
  })

  it("leaves out a heading that follows such a font", () => {
    const design = withShared({ "font-sans": "Menlo, monospace" })

    expect(figmaTokens(design, testCatalog).leftOut).toEqual([
      "font-sans",
      "font-heading",
      "font-mono",
    ])
    for (const file of readFiles(design)) {
      expect(file).not.toHaveProperty("font")
    }
  })

  it("leaves out what it cannot read in one mode from both files", () => {
    const catalog = withStart({
      radius: "calc(1rem + 2px)",
      ring: "color-mix(in oklch, red, blue)",
    })
    const design = withShared({ "font-mono": LORA })

    expect(figmaTokens(design, catalog).leftOut).toEqual(["ring", "radius"])
    for (const variables of readFiles(design, catalog).map(readVariables)) {
      expect(variables).not.toHaveProperty(["color/ring"])
      expect(variables).not.toHaveProperty("radius")
      expect(variables).toHaveProperty(["color/input"])
    }
  })

  it("has no shadows, no component styles and not the name", () => {
    const design = {
      ...unedited,
      name: "Acme",
      tokens: { ...unedited.tokens, shared: { "shadow-md": "0 0 1px red" } },
      rules: { "cn-card": "p-9" },
    }

    expect(figmaTokens(design, testCatalog)).toEqual(
      figmaTokens(unedited, testCatalog)
    )
  })
})

interface Token {
  readonly $type: string
  readonly $value: unknown
}

type Group = Readonly<Record<string, Token | Readonly<Record<string, Token>>>>

/** Light, then dark. */
function readFiles(design: DesignSystem, catalog = testCatalog): Array<Group> {
  return figmaTokens(design, catalog).files.map(({ content }) =>
    JSON.parse(content)
  )
}

/** By the name that Figma gives them: "color.primary" is "color/primary". */
function readVariables(file: Group): Readonly<Record<string, Token>> {
  const variables: Record<string, Token> = {}
  for (const [name, value] of Object.entries(file)) {
    if (name.startsWith("$")) continue
    if (isToken(value)) variables[name] = value
    else {
      for (const [inner, token] of Object.entries(value)) {
        variables[`${name}/${inner}`] = token
      }
    }
  }
  return variables
}

function isToken(value: Group[string]): value is Token {
  return "$value" in value
}

function withShared(
  shared: Readonly<Partial<Record<SharedTokenId, string>>>
): DesignSystem {
  return { ...unedited, tokens: { ...unedited.tokens, shared } }
}

/** Only the catalog itself can have such values: `parseDesign` refuses them. */
function withStart({
  radius,
  ring,
}: Readonly<Record<"radius" | "ring", string>>): Catalog {
  return {
    ...testCatalog,
    styles: testCatalog.styles.map((style) => ({
      ...style,
      tokens: {
        ...style.tokens,
        shared: { ...style.tokens.shared, radius },
        dark: { ...style.tokens.dark, ring },
      },
    })),
  }
}
