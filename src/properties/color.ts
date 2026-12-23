import type { ColorTokenId } from "@/domain/catalog"

/**
 * Colours outside the theme, the same in light and dark. shadcn dims the page
 * behind a dialog with black.
 */
export const FIXED_COLORS = ["black", "white"] as const

export type FixedColor = (typeof FIXED_COLORS)[number]

export type ColorValue =
  | {
      readonly color: ColorTokenId | FixedColor
      /** In percent. At 0 nothing is visible, but the colour is not forgotten. */
      readonly opacity: number
    }
  /** No colour. */
  | { readonly color: "transparent" }
