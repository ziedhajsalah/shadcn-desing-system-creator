import postcss from "postcss"
import { COLOR_TOKEN_IDS, SHARED_TOKEN_IDS } from "../../src/domain/catalog.ts"
import type { SharedTokenId, ThemeTokens } from "../../src/domain/catalog.ts"
import { SAME_AS_BODY } from "../../src/domain/font-choice.ts"
import { readFonts } from "./fonts.ts"
import { readConstant } from "./typescript-source.ts"

interface Preset {
  readonly title: string
  readonly baseColor: string
  readonly theme: string
  readonly chartColor: string
  readonly font: string
  readonly fontHeading: string
  readonly radius: string
}

interface Theme {
  readonly name: string
  readonly cssVars: Readonly<Record<"light" | "dark", Record<string, string>>>
}

/** The files that together define a style's default theme. */
export interface ThemeSources {
  readonly presets: string
  readonly themes: string
  readonly fonts: string
  readonly tailwindTheme: string
}

/** Reads the name and theme of one of shadcn's ready-made styles. */
export function readStyleTheme(
  styleId: string,
  sources: ThemeSources
): { label: string; tokens: ThemeTokens } {
  const presets = readConstant(
    "defaults.ts",
    sources.presets,
    "DEFAULT_PRESETS"
  ) as Readonly<Record<string, Preset>>
  const themes = readConstant(
    "themes.ts",
    sources.themes,
    "THEMES"
  ) as ReadonlyArray<Theme>

  const preset = presets[styleId]
  if (!preset) throw new Error(`defaults.ts: no preset called ${styleId}`)
  // Each of these can change the theme in a way that is not handled here.
  if (
    preset.baseColor !== preset.theme ||
    preset.chartColor !== preset.theme ||
    preset.fontHeading !== "inherit" ||
    preset.radius !== "default"
  ) {
    throw new Error(`defaults.ts: ${styleId} mixes themes, fonts or radii`)
  }

  const theme = findByName(themes, preset.theme, "themes.ts")
  const font = readFonts(sources.fonts).find(({ id }) => id === preset.font)
  if (font?.type !== "sans") {
    throw new Error(`font-definitions.ts: no sans font called ${preset.font}`)
  }
  const { radius, ...light } = theme.cssVars.light

  return {
    label: preset.title,
    tokens: {
      shared: pick(SHARED_TOKEN_IDS, {
        ...readTailwindDefaults(sources.tailwindTheme),
        radius,
        // What the CLI writes for a heading font set to "inherit".
        "font-heading": SAME_AS_BODY,
        "font-sans": font.value,
      }),
      light: pick(COLOR_TOKEN_IDS, light),
      dark: pick(COLOR_TOKEN_IDS, theme.cssVars.dark),
    },
  }
}

/** The shared values that shadcn does not set itself. */
const TAILWIND_TOKEN_IDS: ReadonlySet<string> = new Set<SharedTokenId>([
  "spacing",
  "font-mono",
  "shadow-sm",
  "shadow-md",
  "shadow-lg",
  "shadow-xl",
])

function readTailwindDefaults(css: string): Record<string, string> {
  const values: Record<string, string> = {}
  postcss.parse(css).walkAtRules("theme", (theme) => {
    theme.each((node) => {
      if (node.type !== "decl") return
      const id = node.prop.slice("--".length)
      if (TAILWIND_TOKEN_IDS.has(id)) {
        values[id] = node.value.replace(/\s+/g, " ")
      }
    })
  })
  return values
}

/** Takes exactly these values. A missing or an extra one is an error. */
function pick<TId extends string>(
  ids: ReadonlyArray<TId>,
  values: Readonly<Record<string, string | undefined>>
): Record<TId, string> {
  const others = Object.keys(values).filter(
    (name) => !(ids as ReadonlyArray<string>).includes(name)
  )
  if (others.length > 0) {
    throw new Error(`Unknown theme variables: ${others.join(", ")}`)
  }
  return Object.fromEntries(
    ids.map((id) => {
      const value = values[id]
      if (value === undefined) throw new Error(`No theme variable --${id}`)
      return [id, value]
    })
  ) as Record<TId, string>
}

function findByName<TItem extends { readonly name: string }>(
  items: ReadonlyArray<TItem>,
  name: string,
  fileName: string
): TItem {
  const item = items.find((candidate) => candidate.name === name)
  if (!item) throw new Error(`${fileName}: nothing called ${name}`)
  return item
}
