import type { Catalog } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"

/** A design with the shadcn files that it is built on. */
export interface BuiltDesign {
  readonly design: DesignSystem
  readonly catalog: Catalog
}
