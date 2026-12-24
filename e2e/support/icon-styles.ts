import { currentCatalog } from "@/catalog"

/** For each icon library that the styles use, the first style with its icons. */
export const ICON_STYLES = currentCatalog.styles.filter(
  ({ iconLibrary }, index, styles) =>
    index === styles.findIndex((style) => style.iconLibrary === iconLibrary)
)
