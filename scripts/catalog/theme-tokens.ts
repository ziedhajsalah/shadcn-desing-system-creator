import postcss from "postcss"
import {
  COLOR_TOKEN_IDS,
  ICON_LIBRARY_IDS,
  SHARED_TOKEN_IDS,
} from "../../src/domain/catalog.ts"
import type {
  CatalogFont,
  CatalogStyle,
  FontTokenId,
  FontType,
  SharedTokenId,
} from "../../src/domain/catalog.ts"
import { SAME_AS_BODY } from "../../src/domain/font-choice.ts"
import { readFonts } from "./fonts.ts"
import { readConstant } from "./typescript-source.ts"

interface Preset {
  readonly title: string
  readonly style: string
  readonly baseColor: string
  readonly theme: string
  readonly chartColor: string
  readonly iconLibrary: string
  readonly font: string
  readonly fontHeading: string
  readonly menuAccent: string
  readonly menuColor: string
  readonly radius: string
  readonly rtl: boolean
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
): Omit<CatalogStyle, "id" | "rules"> {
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
  refuseUnknownSettings(styleId, preset)
  const iconLibrary = ICON_LIBRARY_IDS.find((id) => id === preset.iconLibrary)
  if (!iconLibrary) {
    throw new Error(
      `defaults.ts: ${styleId} has the unknown icon library ${preset.iconLibrary}`
    )
  }

  const theme = findByName(themes, preset.theme, "themes.ts")
  const { radius, ...light } = theme.cssVars.light
  const fonts = readFonts(sources.fonts)
  const body = findFont(fonts, preset.font)
  const projectTextFont = TEXT_FONTS[body.type]
  if (!projectTextFont) {
    throw new Error(`defaults.ts: ${styleId} has a ${body.type} font for text`)
  }

  return {
    label: preset.title,
    iconLibrary,
    projectTextFont,
    tokens: {
      shared: pick(SHARED_TOKEN_IDS, {
        ...readTailwindDefaults(sources.tailwindTheme),
        radius,
        // The CLI sets only this one. If it is not font-sans, that is still the
        // body font in this app.
        [projectTextFont]: body.value,
        "font-sans": body.value,
        "font-heading":
          preset.fontHeading === "inherit"
            ? SAME_AS_BODY
            : findFont(fonts, preset.fontHeading).value,
      }),
      light: pick(COLOR_TOKEN_IDS, light),
      dark: pick(COLOR_TOKEN_IDS, theme.cssVars.dark),
    },
  }
}

/**
 * The variable that shadcn's CLI sets to a font for text. It has "font-serif" for a
 * serif font, which this app does not know.
 */
const TEXT_FONTS: Readonly<Record<FontType, FontTokenId | null>> = {
  sans: "font-sans",
  serif: null,
  mono: "font-mono",
}

/** Each of these can change the theme in a way that is not handled here. */
function refuseUnknownSettings(styleId: string, preset: Preset): void {
  const expected: Partial<Preset> = {
    style: styleId,
    baseColor: preset.theme,
    chartColor: preset.theme,
    menuAccent: "subtle",
    menuColor: "default",
    radius: "default",
    rtl: false,
  }
  const odd = Object.entries(expected)
    .map(([name, value]) => [name, value, preset[name as keyof Preset]])
    .filter(([, value, actual]) => value !== actual)
    .map(([name, , actual]) => `${name}: ${actual}`)
  if (odd.length > 0) {
    throw new Error(
      `defaults.ts: ${styleId} has settings that are not handled: ${odd.join(", ")}`
    )
  }
}

function findFont(fonts: ReadonlyArray<CatalogFont>, id: string): CatalogFont {
  const font = fonts.find((candidate) => candidate.id === id)
  if (!font) throw new Error(`font-definitions.ts: no font called ${id}`)
  return font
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
