/**
 * What the rest of the app knows about a catalog: our versioned copy of
 * shadcn's style files. `scripts/sync-catalog.ts` creates the data and
 * `src/catalog` holds it. Everything else depends on these types only.
 */

/** Theme colours. Each has a light and a dark value. */
export const COLOR_TOKEN_IDS = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "border",
  "input",
  "ring",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
] as const

export type ColorTokenId = (typeof COLOR_TOKEN_IDS)[number]

/** Theme values that are the same in light and dark. */
export const SHARED_TOKEN_IDS = [
  "radius",
  "spacing",
  "font-heading",
  "font-sans",
  "font-mono",
  "shadow-sm",
  "shadow-md",
  "shadow-lg",
  "shadow-xl",
] as const

export type SharedTokenId = (typeof SHARED_TOKEN_IDS)[number]

/** The shared values that are fonts. */
export const FONT_TOKEN_IDS = [
  "font-heading",
  "font-sans",
  "font-mono",
] as const satisfies ReadonlyArray<SharedTokenId>

export type FontTokenId = (typeof FONT_TOKEN_IDS)[number]

/** The shared values that are shadows, from small to large. */
export const SHADOW_TOKEN_IDS = [
  "shadow-sm",
  "shadow-md",
  "shadow-lg",
  "shadow-xl",
] as const satisfies ReadonlyArray<SharedTokenId>

export type ShadowTokenId = (typeof SHADOW_TOKEN_IDS)[number]

export const STATE_IDS = [
  "default",
  "hover",
  "focus",
  "disabled",
  "invalid",
  "open",
  "selected",
  // The small size of a part that has no rule for each size, such as a card. Its
  // classes for that have a modifier, as those for a state do.
  "small",
] as const

export type StateId = (typeof STATE_IDS)[number]

export const FONT_TYPES = ["sans", "serif", "mono"] as const

export type FontType = (typeof FONT_TYPES)[number]

/**
 * The icon libraries of the styles, by shadcn's names. It has more: the sync stops
 * at a style with one that is not here.
 */
export const ICON_LIBRARY_IDS = ["lucide", "hugeicons", "phosphor"] as const

export type IconLibraryId = (typeof ICON_LIBRARY_IDS)[number]

/** Style and rule ids come from shadcn, so they are checked at run time. */
export type StyleId = string
export type RuleId = `cn-${string}`

/** The value of every theme variable, as written in CSS. */
export interface ThemeTokens {
  readonly shared: Readonly<Record<SharedTokenId, string>>
  readonly light: Readonly<Record<ColorTokenId, string>>
  readonly dark: Readonly<Record<ColorTokenId, string>>
}

export interface CatalogStyle {
  readonly id: StyleId
  readonly label: string
  /** Where a new project of the style has its icons from. */
  readonly iconLibrary: IconLibraryId
  /**
   * The font variable that the text of a new project uses. In this app that is
   * always `font-sans`, but shadcn takes `font-mono` for a style with a mono font:
   * `html { @apply font-mono }`. See `themeFonts`.
   */
  readonly projectTextFont: FontTokenId
  readonly tokens: ThemeTokens
  /**
   * The class list of every editable rule: one for each part below, and no
   * others.
   */
  readonly rules: Readonly<Record<RuleId, string>>
}

/** One editable piece of a component, such as "Size default" of Button. */
export interface CatalogPart {
  readonly ruleId: RuleId
  readonly label: string
  readonly kind: "base" | "part" | "variant" | "size"
}

export interface CatalogComponent {
  /** The file name in shadcn, such as "button". */
  readonly id: string
  readonly label: string
  readonly parts: ReadonlyArray<CatalogPart>
  /** The states this component can be in. Always includes "default". */
  readonly states: ReadonlyArray<StateId>
  /**
   * Another one in another version when shadcn has changed the code of the
   * component, apart from the classes that its rules have.
   */
  readonly fingerprint: string
}

/** A font that shadcn offers. */
export interface CatalogFont {
  /** shadcn's name for it, such as "geist". */
  readonly id: string
  readonly label: string
  readonly type: FontType
  /** What a font variable is set to, such as "'Geist Variable', sans-serif". */
  readonly value: string
  /** The npm package with its files. Its main stylesheet loads the font. */
  readonly packageName: string
  /** How a Next.js project loads it from Google, with `next/font/google`. */
  readonly google: GoogleFont
}

export interface GoogleFont {
  /** The function to import, such as "Noto_Sans". */
  readonly importName: string
  readonly subsets: ReadonlyArray<string>
  /** Only for a font that is not variable: the weights it has. */
  readonly weights?: ReadonlyArray<string>
}

export interface Catalog {
  /** Stored in every design, so old links keep building the same way. */
  readonly version: string
  readonly styles: ReadonlyArray<CatalogStyle>
  readonly components: ReadonlyArray<CatalogComponent>
  readonly fonts: ReadonlyArray<CatalogFont>
}
