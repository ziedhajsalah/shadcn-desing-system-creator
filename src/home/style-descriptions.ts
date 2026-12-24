import type { StyleId } from "@/domain/catalog"

/**
 * What to look for in the picture of each style. shadcn has descriptions too, but
 * they compare a style with others that someone new does not know yet.
 */
export const STYLE_DESCRIPTIONS: Readonly<Record<StyleId, string>> = {
  nova: "Neat and compact. A good place to start.",
  vega: "Clean and familiar, with more room.",
  maia: "Round and friendly, with a lot of space.",
  lyra: "Square corners, and a font for code.",
  mira: "Small text and controls, to fit in more.",
  luma: "Soft and very round, with filled fields.",
  sera: "Like a magazine, with serif titles.",
  rhea: "Like Luma, but more compact.",
}
