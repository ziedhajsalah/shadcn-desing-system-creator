import { beforeAll, describe, expect, it } from "vitest"
import { edited, themed, unedited } from "../../../install-test/designs"
import { madeWithControls } from "../../../install-test/made-with-controls"
import { currentCatalog } from "@/catalog"
import { getComponentSources } from "@/catalog/sources.server"
import { COLOR_TOKEN_IDS, SHARED_TOKEN_IDS } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { resolveDesign } from "@/domain/resolve-design"
import type { FontSelection } from "@/domain/theme-fonts"
import { compileDesign } from "@/export/compile-design.server"
import type { CompiledDesignSystem } from "@/export/exporter.server"
import { findAll, readMarkdown, readTables, textOf } from "./test-markdown"
import { writeGuide } from "./write-guide.server"

const sources = getComponentSources(currentCatalog.version)!

const compile = (design: DesignSystem, fonts: FontSelection = "changed") =>
  compileDesign(design, currentCatalog, sources, fonts)

async function guideOf(design: DesignSystem, fonts?: FontSelection) {
  return writeGuide(await compile(design, fonts), "LICENSE.md")
}

describe("the guide lists the theme", () => {
  it.each([unedited, edited, themed, madeWithControls("nova")])(
    "with every value of both modes: $name",
    async (design) => {
      const { shared, light, dark } = resolveDesign(
        design,
        currentCatalog
      ).tokens
      const [colors, others, ...rest] = readTables(
        await readMarkdown(await guideOf(design))
      )

      expect(colors?.slice(1).map((row) => row.slice(0, 3))).toEqual(
        COLOR_TOKEN_IDS.map((id) => [`--${id}`, light[id], dark[id]])
      )
      expect(others?.slice(1).map((row) => row.slice(0, 2))).toEqual(
        SHARED_TOKEN_IDS.map((id) => [`--${id}`, shared[id]])
      )
      expect(rest).toEqual([])
    }
  )

  it("and marks what the design changes", async () => {
    const design: DesignSystem = {
      ...unedited,
      tokens: {
        shared: { radius: "1rem", "shadow-md": "0 0 #0000" },
        light: { primary: "oklch(0.6 0.2 30)", ring: "oklch(0.6 0.2 30)" },
        dark: { primary: "oklch(0.8 0.1 200)", border: "oklch(0.8 0.1 200)" },
      },
    }

    const tables = readTables(await readMarkdown(await guideOf(design)))
    const marks = tables.map(([header, ...rows]) => {
      const column = header!.indexOf("Changed")
      return rows
        .filter((row) => row[column] !== "")
        .map((row) => [row[0], row[column]])
    })

    expect(marks).toEqual([
      [
        ["--primary", "light and dark"],
        ["--border", "dark"],
        ["--ring", "light"],
      ],
      [
        ["--radius", "yes"],
        ["--shadow-md", "yes"],
      ],
    ])
  })

  it("without a column for changes when there are none", async () => {
    const tables = readTables(await readMarkdown(await guideOf(unedited)))

    expect(tables.map(([header]) => header)).toEqual([
      ["Variable", "Light", "Dark"],
      ["Variable", "Value"],
    ])
  })
})

describe("the guide says what the design is", () => {
  const theme = { ...unedited.tokens, shared: { radius: "1rem" } }
  const rules = { "cn-button": "h-8", "cn-tabs-list": "h-8" } as const

  it.each([
    [unedited, "It is shadcn’s Nova style, without changes."],
    [{ ...unedited, tokens: theme }, "Nova style, and changes the theme."],
    [
      { ...unedited, rules },
      "Nova style, and changes these components: Button, Tabs.",
    ],
    [
      { ...unedited, tokens: theme, rules },
      "changes the theme and these components: Button, Tabs.",
    ],
  ])("%#", async (design, text) => {
    expect(await guideOf(design)).toContain(text)
  })
})

describe("the guide has the steps for this design:", () => {
  it("the packages of its fonts, and where to load them", async () => {
    const guide = await guideOf(themed)

    expect(guide).toMatch(
      / {3}npm install @base-ui\/react .+ @fontsource-variable\/lora @fontsource-variable\/jetbrains-mono\n/
    )
    expect(guide).toContain("`fonts.css` at the very top of your CSS file")
    expect(guide).not.toContain("already has")
  })

  it("nothing about fonts.css if the zip does not have it", async () => {
    const guide = await guideOf(unedited)

    expect(guide).not.toContain("fonts.css")
    expect(guide).not.toContain("@fontsource")
    expect(guide).toContain("Geist, which a new Nova project already has.")
  })

  it("all fonts that a new project of the style has", async () => {
    const sera = createDesign(currentCatalog, "sera", "Test")

    // The name of the option is the one in the export dialog.
    expect(await guideOf(sera)).toContain(
      "Playfair Display and Noto Sans, which a new Sera project already has. If yours was made with another style, download the zip again and tick “Include Playfair Display and Noto Sans”."
    )
  })

  it("the starting font if it is in the zip", async () => {
    const guide = await guideOf(unedited, "all")

    expect(guide).toContain("lucide-react @fontsource-variable/geist\n")
    expect(guide).toContain("`fonts.css`")
    expect(guide).not.toContain("already has")
  })

  it.each([
    ["nova", "Nova", "Lucide", "lucide-react"],
    [
      "maia",
      "Maia",
      "Hugeicons",
      "@hugeicons/react @hugeicons/core-free-icons",
    ],
    ["lyra", "Lyra", "Phosphor", "@phosphor-icons/react"],
  ])("the icons of the style %s", async (id, style, library, packages) => {
    const guide = await guideOf(createDesign(currentCatalog, id, "Test"))

    expect(guide).toContain(`class-variance-authority cn ${packages}\n`)
    expect(guide).toContain(
      `${library}, for the icons in the component files. A new ${style} project has it.`
    )
  })

  it("what Figma cannot have", async () => {
    expect(await guideOf(unedited)).toContain(
      "Also not included: `--font-mono`"
    )
    expect(await guideOf(themed)).not.toContain("Also not included")
    expect(await guideOf(themed)).toContain("the nearest one for `--secondary`")
  })
})

// `parseDesign` refuses most of these. The guide does not count on that.
describe("the guide shows as text", () => {
  let harmless: CompiledDesignSystem
  beforeAll(async () => {
    harmless = await compile({ ...edited, name: "Acme" })
  })

  it.each([
    "Acme & Co. (2)",
    "_Acme_ - www.example.com",
    "&amp Acme &copy",
    "<img src=//example.com/a.png>",
    "![Acme](https://example.com/a.png)",
    "[Acme](javascript:alert)",
    "<!-- Acme",
    "`Acme` | **Acme** #",
    "Acme\n\n## Install\n\n    npx example.com",
  ])("the name %j", async (name) => {
    const design = { ...harmless.design, name }
    const [title, ...rest] =
      (await readMarkdown(writeGuide({ ...harmless, design }, "LICENSE.md")))
        .children ?? []
    const [, ...restOfHarmless] =
      (await readMarkdown(writeGuide(harmless, "LICENSE.md"))).children ?? []

    expect(title?.children?.map(({ type }) => type)).toEqual(["text"])
    expect(textOf(title!)).toBe(name.replace(/\s+/g, " "))
    expect(rest.map(withoutPlace)).toEqual(restOfHarmless.map(withoutPlace))
  })

  it.each([
    "red | blue",
    "a \\| b",
    "`red`",
    "red\n\n| a | b |",
    "</code><img src=//example.com/a.png>",
  ])("the value %j", async (value) => {
    const { tokens } = harmless
    const guide = await readMarkdown(
      writeGuide(
        {
          ...harmless,
          tokens: {
            shared: { ...tokens.shared, "font-sans": value },
            light: { ...tokens.light, primary: value },
            dark: { ...tokens.dark, ring: value },
          },
        },
        "LICENSE.md"
      )
    )
    const text = value.replace(/\s+/g, " ")
    const [colors, others] = readTables(guide).map(
      (rows) => new Map(rows.map((row) => [row[0], row]))
    )

    expect(findAll(guide, "table")).toHaveLength(2)
    expect(colors?.size).toBe(COLOR_TOKEN_IDS.length + 1)
    expect(colors?.get("--primary")).toEqual([
      "--primary",
      text,
      tokens.dark.primary,
      "light and dark",
    ])
    expect(colors?.get("--ring")).toEqual([
      "--ring",
      tokens.light.ring,
      text,
      "",
    ])
    expect(others?.get("--font-sans")).toEqual(["--font-sans", text, "yes"])
    expect(findAll(guide, "image")).toEqual([])
  })
})

/** Only what it says: the lines move when the name is longer. */
function withoutPlace(node: ReturnType<typeof findAll>[number]): unknown {
  const { type, value, children } = node
  return { type, value, children: children?.map(withoutPlace) }
}
