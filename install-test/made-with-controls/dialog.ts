import { backgroundColor } from "@/properties/background-color"
import { borderWidth } from "@/properties/border-width"
import { fontSize } from "@/properties/font-size"
import { fontWeight } from "@/properties/font-weight"
import { gap } from "@/properties/gap"
import { height } from "@/properties/height"
import { horizontalPadding } from "@/properties/horizontal-padding"
import { letterSpacing } from "@/properties/letter-spacing"
import { radius } from "@/properties/radius"
import { ringWidth } from "@/properties/ring-width"
import { shadow } from "@/properties/shadow"
import { textColor } from "@/properties/text-color"
import { verticalPadding } from "@/properties/vertical-padding"
import { color, set, setEither, steps } from "./change"
import type { RuleEdits } from "./change"

/** The rules of Dialog. */
export const dialog: RuleEdits = (edit) => ({
  ...edit(
    "cn-dialog-overlay",
    set(backgroundColor, color("primary", 45)),
    set(backgroundColor, color("black", 70), "default", "dark")
  ),
  ...edit(
    "cn-dialog-content",
    set(horizontalPadding, steps(8)),
    set(verticalPadding, steps(5)),
    set(gap, steps(7)),
    set(radius, { step: "4xl" }),
    setEither(shadow, ["xl", "sm"]),
    set(ringWidth, 0)
  ),
  // On the same element as the rules of a Button, and it wins.
  ...edit(
    "cn-dialog-close",
    set(height, steps(9)),
    set(radius, { step: "full" }),
    set(backgroundColor, color("chart-1"), "hover"),
    set(ringWidth, 6, "focus")
  ),
  ...edit("cn-dialog-header", set(gap, steps(4))),
  ...edit(
    "cn-dialog-footer",
    set(backgroundColor, color("accent")),
    set(borderWidth, 2),
    set(gap, steps(5))
  ),
  ...edit(
    "cn-dialog-title",
    set(fontSize, { step: "2xl", lineHeight: "8" }),
    set(fontWeight, "bold"),
    set(textColor, color("chart-2"), "default", "dark")
  ),
  ...edit(
    "cn-dialog-description",
    set(textColor, color("foreground", 70)),
    set(letterSpacing, -2.5)
  ),
})
