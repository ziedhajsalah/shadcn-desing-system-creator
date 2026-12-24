import { createContext, use } from "react"
import type { ReactElement } from "react"
import type { HugeiconsName } from "./icons/hugeicons"
import type { IconProps } from "./icons/icon-props"
import type { LucideName } from "./icons/lucide"
import type { PhosphorName } from "./icons/phosphor"

/*
 * Gives the components in `<version>/preview` the icons of a library. An install
 * writes those of the project into the files. Here the library can change at any
 * time.
 */

/**
 * An icon, by its name in each library. TypeScript only knows the names in
 * `icons/`, so it finds an icon that is not there.
 */
export interface IconNames extends LucideName, HugeiconsName, PhosphorName {}

/** Draws an icon of one library, as shadcn's CLI writes it. */
export type DrawIcon = (names: IconNames, props: IconProps) => ReactElement

/** No default: a page that shows an icon has to say whose. */
export const IconsContext = createContext<DrawIcon | null>(null)

interface IconPlaceholderProps extends IconNames, IconProps {
  /** shadcn names these too, but no style has their icons. */
  readonly tabler?: string
  readonly remixicon?: string
}

/** Stands for an icon in shadcn's sources, which name it in every library. */
export function IconPlaceholder({
  lucide,
  hugeicons,
  phosphor,
  tabler: _tabler,
  remixicon: _remixicon,
  ...props
}: IconPlaceholderProps) {
  const draw = use(IconsContext)
  if (!draw) throw new Error("<CatalogComponents> needs `icons` for an icon.")
  return draw({ lucide, hugeicons, phosphor }, props)
}
