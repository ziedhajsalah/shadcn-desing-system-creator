import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import { FONT_TOKEN_IDS } from "@/domain/catalog"
import type { CatalogStyle } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { SAME_AS_BODY } from "@/domain/font-choice"
import { resolveDesign } from "@/domain/resolve-design"
import { themeFonts } from "@/domain/theme-fonts"
import type { ThemeFonts } from "@/domain/theme-fonts"
import { fontItem, planFonts } from "@/export/font-item.server"

/*
 * A project has to get the fonts of the preview. This works out which ones it has,
 * from the CSS file of a new project and from what an output changes there.
 * `install-test/fonts.spec.ts` looks at some of them in a real project.
 */

const { styles } = currentCatalog

/** What decides the fonts of a project. */
interface ProjectFonts {
  /** The font variables, by their names without the dashes. */
  readonly variables: Readonly<Record<string, string>>
  /** The variable in the project's rule for `html`. */
  readonly text: string
}

const OUTPUTS: Readonly<
  Record<string, (project: ProjectFonts, fonts: ThemeFonts) => ProjectFonts>
> = {
  // The zip has the same CSS.
  "the CSS to paste": (project, { variables, setsTextFont }) => ({
    variables: { ...project.variables, ...variables },
    text: setsTextFont ? "font-sans" : project.text,
  }),
  "the install command": installFonts,
}

const HEADINGS = [
  null,
  SAME_AS_BODY,
  ...["lora", "jetbrains-mono"].map(valueOf),
]
const BODIES = [
  null,
  ...["lora", "geist", "geist-mono", "jetbrains-mono"].map(valueOf),
]
const CODES = [null, ...["geist-mono", "jetbrains-mono"].map(valueOf)]

describe.each(Object.entries(OUTPUTS))("%s", (_, install) => {
  it.each(styles)(
    "gives a $label project the fonts of the preview, whatever changes",
    (style) => {
      for (const design of listDesigns(style)) {
        const fonts = themeFonts(design, currentCatalog, "changed")
        const project = install(readNewProject(style.id), fonts)

        expect(readFonts(project), describeFonts(design)).toEqual(
          previewFonts(design)
        )
      }
    }
  )

  it.each(styles)(
    "gives them to a project of any style, for a $label design with all fonts",
    (style) => {
      for (const design of listDesigns(style)) {
        const fonts = themeFonts(design, currentCatalog, "all")
        for (const { id } of styles) {
          const project = install(readNewProject(id), fonts)

          expect(readFonts(project), `${id}: ${describeFonts(design)}`).toEqual(
            previewFonts(design)
          )
        }
      }
    }
  )
})

/** What shadcn's CLI does with the font items, and with the rest of our answer. */
function installFonts(
  { variables, text }: ProjectFonts,
  fonts: ThemeFonts
): ProjectFonts {
  const plan = planFonts(fonts)
  const installed = { ...variables }
  let installedText = text
  for (const use of plan.uses) {
    const item = fontItem(use)
    if (item.type !== "registry:font") throw new Error("This is no font.")
    const { family, variable, selector } = item.font
    const name = variable.slice(2)
    installed[name] = family
    // The CLI also makes it the font of the text then.
    const isOfCli = ["font-sans", "font-serif", "font-mono"].includes(name)
    if (isOfCli && !selector) installedText = name
  }
  return {
    variables: { ...installed, ...plan.variables },
    text: fonts.setsTextFont ? "font-sans" : installedText,
  }
}

function readNewProject(styleId: string): ProjectFonts {
  const css = readFileSync(`install-test/new-projects/${styleId}.css`, "utf8")
  const variables = css.matchAll(/^\s*--(font-\w+): (.+);$/gm)
  return {
    variables: {
      // Tailwind's own, for what the project does not set.
      "font-sans": "ui-sans-serif, system-ui, sans-serif",
      "font-mono": SYSTEM_MONO,
      ...Object.fromEntries(
        Array.from(variables, ([, name, value]) => [name, value])
      ),
    },
    text: /html \{\s*@apply (font-\w+);/.exec(css)?.[1] ?? "",
  }
}

const SYSTEM_MONO =
  styles.find(({ id }) => id === "nova")?.tokens.shared["font-mono"] ?? ""

/** The fonts of the text, of headings and of code. */
function readFonts({ variables, text }: ProjectFonts) {
  const read = (name: string): string => {
    const value = variables[name] ?? ""
    const other = /^var\(--(.+)\)$/.exec(value)?.[1]
    return other ? read(other) : value
  }
  return {
    text: read(text),
    heading: read("font-heading"),
    code: read("font-mono"),
  }
}

/** The preview has the design's own variables, and `font-sans` for text. */
function previewFonts(design: DesignSystem) {
  const { shared } = resolveDesign(design, currentCatalog).tokens
  return readFonts({ variables: { ...shared }, text: "font-sans" })
}

function listDesigns({ id }: CatalogStyle): ReadonlyArray<DesignSystem> {
  return HEADINGS.flatMap((heading) =>
    BODIES.flatMap((body) =>
      CODES.map((code) => {
        const edits = {
          "font-heading": heading,
          "font-sans": body,
          "font-mono": code,
        }
        const shared = Object.fromEntries(
          Object.entries(edits).filter(([, value]) => value !== null)
        )
        return {
          ...createDesign(currentCatalog, id, "Test"),
          tokens: { shared, light: {}, dark: {} },
        }
      })
    )
  )
}

function describeFonts({ tokens: { shared } }: DesignSystem): string {
  return FONT_TOKEN_IDS.map((id) => `${id}: ${shared[id] ?? "-"}`).join(", ")
}

function valueOf(fontId: string): string {
  const font = currentCatalog.fonts.find(({ id }) => id === fontId)
  if (!font) throw new Error(`The catalog has no font ${fontId}.`)
  return font.value
}
