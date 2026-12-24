import type { ColorTokenId, SharedTokenId } from "@/domain/catalog"
import type { TokenId } from "@/domain/edit-design"
import { colorLabel } from "./colors/color-groups"

const SHARED_LABELS: Readonly<Record<SharedTokenId, string>> = {
  radius: "Radius",
  spacing: "Spacing",
  "font-heading": "Heading font",
  "font-sans": "Body font",
  "font-mono": "Code font",
  "shadow-sm": "shadow-sm",
  "shadow-md": "shadow-md",
  "shadow-lg": "shadow-lg",
  "shadow-xl": "shadow-xl",
}

/** What the editor calls a theme variable. */
export function tokenLabel(id: TokenId): string {
  return isShared(id) ? SHARED_LABELS[id] : colorLabel(id)
}

function isShared(id: SharedTokenId | ColorTokenId): id is SharedTokenId {
  return id in SHARED_LABELS
}
