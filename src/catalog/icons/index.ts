import type { DrawIcon } from "@/catalog/live-icons"
import type { IconLibraryId } from "@/domain/catalog"
import { drawHugeicons } from "./hugeicons"
import { drawLucide } from "./lucide"
import { drawPhosphor } from "./phosphor"

/**
 * Draws the icons of each library, for `CatalogComponents`. Only the preview page
 * needs all of them, so nothing else should import this.
 */
export const iconSets: Readonly<Record<IconLibraryId, DrawIcon>> = {
  lucide: drawLucide,
  hugeicons: drawHugeicons,
  phosphor: drawPhosphor,
}
