import { backgroundColor } from "@/properties/background-color"
import { borderColor } from "@/properties/border-color"
import { borderWidth } from "@/properties/border-width"
import { cardSpacing } from "@/properties/card-spacing"
import { fontSize } from "@/properties/font-size"
import { fontWeight } from "@/properties/font-weight"
import { gap } from "@/properties/gap"
import { horizontalPadding } from "@/properties/horizontal-padding"
import { letterSpacing } from "@/properties/letter-spacing"
import { radius } from "@/properties/radius"
import { ringColor } from "@/properties/ring-color"
import { ringWidth } from "@/properties/ring-width"
import { shadow } from "@/properties/shadow"
import { textColor } from "@/properties/text-color"
import { verticalPadding } from "@/properties/vertical-padding"
import { color, pixels, set, setEither, steps } from "./change"
import type { RuleEdits } from "./change"

/** The rules of Card. */
export const card: RuleEdits = (edit) => ({
  ...edit(
    "cn-card",
    set(cardSpacing, steps(7)),
    set(cardSpacing, pixels(10), "small"),
    set(radius, { step: "3xl" }),
    set(backgroundColor, color("secondary")),
    set(backgroundColor, color("chart-5", 40), "default", "dark"),
    set(ringWidth, 2),
    set(ringColor, color("chart-1", 30)),
    set(shadow, "lg"),
    set(shadow, "none", "small")
  ),
  ...edit(
    "cn-card-header",
    set(gap, steps(3)),
    set(gap, steps(0.5), "small"),
    set(backgroundColor, color("accent"))
  ),
  ...edit(
    "cn-card-title",
    set(fontSize, { step: "xl", lineHeight: null }),
    set(fontSize, { pixels: 17, lineHeight: null }, "small"),
    set(fontWeight, "bold")
  ),
  ...edit(
    "cn-card-description",
    set(textColor, color("chart-3")),
    set(textColor, color("foreground", 80), "default", "dark"),
    set(letterSpacing, 2.5, "small")
  ),
  ...edit(
    "cn-card-content",
    // It no longer follows the card's spacing.
    set(horizontalPadding, steps(9)),
    set(verticalPadding, steps(2), "small")
  ),
  ...edit(
    "cn-card-footer",
    set(borderWidth, 3),
    set(borderColor, color("ring", 60)),
    setEither(backgroundColor, [null, color("muted", 50)]),
    set(backgroundColor, color("ring", 20), "small")
  ),
})
