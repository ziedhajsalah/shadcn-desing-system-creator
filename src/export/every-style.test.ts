import { strFromU8, strToU8, unzipSync } from "fflate"
import { describe, expect, it } from "vitest"
import { currentCatalog, getCatalog } from "@/catalog"
import type { CatalogStyle, RuleId, ThemeTokens } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { readDesignFile } from "@/domain/design-file"
import type { DesignSystem } from "@/domain/design-schema"
import { colorToken } from "@/domain/design-token"
import { figmaTokens } from "@/domain/figma-tokens"
import { packDesign } from "@/domain/link/pack-design"
import { themeCss } from "@/domain/theme-css"
import { respondToDownload } from "@/export/respond-to-download.server"
import { respondToInstall } from "@/export/respond-to-install.server"
import type { RegistryItem } from "@/export/shadcn.server"

/*
 * Every output has the style that the design was started with. What an output
 * looks like is tested next to it, with one style.
 */

const BUTTON = "h-11 gap-2 px-6"
/** As a design keeps them. In other forms, a link would change them. */
const RED = "oklch(0.62796 0.25768 29.234)"
const BLUE = "oklch(0.45201 0.31321 264.052)"

interface Case {
  readonly name: string
  readonly design: DesignSystem
  /** What the outputs have to show, worked out without the code under test. */
  readonly tokens: ThemeTokens
  readonly rules: Readonly<Record<RuleId, string>>
}

function casesOf({ id, label, tokens, rules }: CatalogStyle): Array<Case> {
  const unedited = createDesign(currentCatalog, id, label)
  const edits = {
    shared: { radius: "1.25rem" },
    light: { primary: RED },
    dark: { primary: BLUE },
  }
  const ruleEdits = { "cn-button-size-default": BUTTON }
  return [
    { name: `unedited ${label}`, design: unedited, tokens, rules },
    {
      name: `edited ${label}`,
      design: { ...unedited, tokens: edits, rules: ruleEdits },
      tokens: {
        shared: { ...tokens.shared, ...edits.shared },
        light: { ...tokens.light, ...edits.light },
        dark: { ...tokens.dark, ...edits.dark },
      },
      rules: { ...rules, ...ruleEdits },
    },
  ]
}

describe.each(currentCatalog.styles.flatMap(casesOf))(
  "$name",
  ({ design, tokens, rules }) => {
    const { shared, light, dark } = tokens
    const variables = {
      light: { ...light, radius: shared.radius },
      dark,
      theme: {
        spacing: shared.spacing,
        "shadow-sm": shared["shadow-sm"],
        "shadow-md": shared["shadow-md"],
        "shadow-lg": shared["shadow-lg"],
        "shadow-xl": shared["shadow-xl"],
      },
    }

    it("is in the answer to the install command", async () => {
      const item = await install(design)

      expect(item.cssVars).toEqual(variables)
      expectRules(rules, (id) => fileOf(item, id))
    })

    it("is in the CSS", () => {
      const { css } = themeCss(design, currentCatalog, "changed")

      expect(readBlock(css, ":root")).toEqual(variables.light)
      expect(readBlock(css, ".dark")).toEqual(variables.dark)
      expect(readBlock(css, "@theme inline")).toEqual(variables.theme)
    })

    it("is in the zip, which opens as the same design", async () => {
      const files = await download(design)

      expectRules(rules, (id) => files[`components/ui/${id}.tsx`])
      expect(files["theme.css"]).toBe(
        themeCss(design, currentCatalog, "changed").css
      )
      expect(
        readDesignFile(strToU8(files["design-system.json"] ?? ""), getCatalog)
      ).toEqual({ ok: true, value: design })
    })

    it("is in the files for Figma", () => {
      const { files, leftOut } = figmaTokens(design, currentCatalog)
      const [inLight, inDark] = files.map(({ content }) => JSON.parse(content))
      const labelOf = (value: string) =>
        currentCatalog.fonts.find((font) => font.value === value)?.label

      // Figma has no variable for a list of system fonts.
      const mono = labelOf(shared["font-mono"])
      expect(leftOut).toEqual(mono ? [] : ["font-mono"])
      for (const file of [inLight, inDark]) {
        expect(file.radius.$value).toEqual({
          value: parseFloat(shared.radius) * 16,
          unit: "px",
        })
        expect(file.font.sans.$value).toBe(labelOf(shared["font-sans"]))
        expect(file.font.mono?.$value).toBe(mono)
        expect(file.font.heading.$value).toBe(
          labelOf(shared["font-heading"]) ?? labelOf(shared["font-sans"])
        )
      }
      expect(inLight.color).toEqual(toFigma(light))
      expect(inDark.color).toEqual(toFigma(dark))
    })
  }
)

it("the styles do not give the same files", async () => {
  const designs = currentCatalog.styles.map(({ id }) =>
    createDesign(currentCatalog, id, "Test")
  )
  const answers = await Promise.all(designs.map(install))

  expect(new Set(answers.map((item) => JSON.stringify(item.files))).size).toBe(
    designs.length
  )
})

function toFigma(colors: ThemeTokens["light"]): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(colors).map(([id, value]) => [id, colorToken(value)])
  )
}

/** Checks the rules that no other class in the file can replace a part of. */
function expectRules(
  rules: Case["rules"],
  read: (componentId: string) => string | undefined
) {
  for (const [componentId, ruleId] of [
    ["button", "cn-button-size-default"],
    ["badge", "cn-badge-variant-secondary"],
    ["card", "cn-card-description"],
    ["input", "cn-input"],
  ] as const) {
    const classes = rules[ruleId]
    expect(classes, ruleId).toBeTruthy()
    expect(read(componentId), ruleId).toContain(classes)
  }
}

function payloadOf(design: DesignSystem): string {
  const packed = packDesign(design)
  if (!packed.ok) throw new Error(packed.error.message)
  return packed.value.payload
}

async function install(design: DesignSystem): Promise<RegistryItem> {
  const response = await respondToInstall(payloadOf(design), {
    origin: "https://example.com",
    fonts: "changed",
  })
  expect(response.status).toBe(200)
  return response.json()
}

function fileOf(item: RegistryItem, componentId: string): string | undefined {
  const files = item.files ?? []
  return files.find(({ path }) => path.endsWith(`/${componentId}.tsx`))?.content
}

async function download(design: DesignSystem): Promise<Record<string, string>> {
  const { body } = new Response(payloadOf(design))
  const response = await respondToDownload(body, "changed")
  expect(response.status).toBe(200)
  const files = unzipSync(new Uint8Array(await response.arrayBuffer()))
  return Object.fromEntries(
    Object.entries(files).map(([path, bytes]) => [path, strFromU8(bytes)])
  )
}

/** The variables in one block of the CSS, by their names without the dashes. */
function readBlock(css: string, selector: string): Record<string, string> {
  const [, block = ""] = css.split(`\n${selector} {\n`)
  const [content = ""] = block.split("\n}")
  return Object.fromEntries(
    [...content.matchAll(/^ {2}--([\w-]+): (.+);$/gm)].map(
      ([, name = "", value = ""]) => [name, value]
    )
  )
}
