import type { Catalog, IconLibraryId, ThemeTokens } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import type { ThemeFonts } from "@/domain/theme-fonts"

/** One component's file, with every rule replaced by its classes. */
export interface CompiledComponent {
  /** The component's id in the catalog, such as "button". */
  readonly id: string
  /**
   * The text of its .tsx file, in the form shadcn's CLI expects. The CLI still
   * has to point the imports at the project and fill in the icons and the
   * heading font. For an output without the CLI, `finishComponent` does that.
   */
  readonly source: string
}

/** A design turned into finished files. Every output is made from this. */
export interface CompiledDesignSystem {
  /** The design itself, as `parseDesign` gave it. */
  readonly design: DesignSystem
  /** The one that the design was made with. */
  readonly catalog: Catalog
  /** Every variable of the theme, with the design's changes. */
  readonly tokens: ThemeTokens
  /** The part of the design's fonts to write into the project. */
  readonly fonts: ThemeFonts
  /** For an output without the CLI. That uses the icons of the project. */
  readonly iconLibrary: IconLibraryId
  readonly components: ReadonlyArray<CompiledComponent>
  /** The npm packages the components need, apart from React and the icons. */
  readonly dependencies: ReadonlyArray<string>
}

export type ExporterId = "registry-item" | "zip"

/** Turns a compiled design into one kind of output. */
export interface Exporter<TOutput> {
  readonly id: ExporterId
  export: (compiled: CompiledDesignSystem) => Promise<TOutput>
}
