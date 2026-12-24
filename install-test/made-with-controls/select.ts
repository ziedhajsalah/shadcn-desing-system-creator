import { backgroundColor } from "@/properties/background-color"
import { borderColor } from "@/properties/border-color"
import { fontSize } from "@/properties/font-size"
import { fontWeight } from "@/properties/font-weight"
import { gap } from "@/properties/gap"
import { height } from "@/properties/height"
import { horizontalPadding } from "@/properties/horizontal-padding"
import { letterSpacing } from "@/properties/letter-spacing"
import { opacity } from "@/properties/opacity"
import { radius } from "@/properties/radius"
import { ringColor } from "@/properties/ring-color"
import { ringWidth } from "@/properties/ring-width"
import { shadow } from "@/properties/shadow"
import { textColor } from "@/properties/text-color"
import { verticalPadding } from "@/properties/vertical-padding"
import { color, pixels, set, setEither, steps } from "./change"
import type { RuleEdits } from "./change"

/** The rules of Select. */
export const select: RuleEdits = (edit) => ({
  ...edit(
    "cn-select-trigger",
    // It has a height for each of its two sizes.
    setEither(height, [steps(10), steps(12)]),
    set(horizontalPadding, steps(4)),
    set(radius, { step: "full" }),
    set(backgroundColor, color("accent"), "hover"),
    set(backgroundColor, color("ring", 25), "hover", "dark"),
    setEither(ringWidth, [1, 2], "focus"),
    set(opacity, 25, "disabled"),
    set(ringColor, color("destructive", 60), "invalid"),
    set(borderColor, color("chart-1"), "open")
  ),
  ...edit(
    "cn-select-trigger-icon",
    set(height, steps(5)),
    set(textColor, color("primary")),
    set(opacity, 40, "open")
  ),
  ...edit(
    "cn-select-value",
    set(fontWeight, "semibold"),
    set(letterSpacing, 2.5)
  ),
  ...edit(
    "cn-select-content",
    set(radius, { pixels: 3 }),
    set(shadow, "xl"),
    set(backgroundColor, color("muted")),
    set(ringColor, color("chart-2"), "default", "dark")
  ),
  // On the same element as the rule above. It has no colours of its own.
  ...edit("cn-select-content-logical", set(ringWidth, 3)),
  ...edit(
    "cn-select-group",
    set(horizontalPadding, steps(2)),
    set(verticalPadding, steps(3))
  ),
  ...edit(
    "cn-select-label",
    set(fontSize, { step: "sm", lineHeight: null }),
    set(fontWeight, "bold"),
    set(textColor, color("chart-4"), "default", "dark")
  ),
  ...edit(
    "cn-select-item",
    setEither(verticalPadding, [steps(2), steps(3)]),
    setEither(radius, [{ step: "none" }, { step: "sm" }]),
    set(backgroundColor, color("primary"), "focus"),
    set(textColor, color("primary-foreground"), "focus"),
    set(opacity, 20, "disabled"),
    set(fontWeight, "bold", "selected"),
    set(backgroundColor, color("ring", 15), "selected", "dark")
  ),
  ...edit("cn-select-item-text", set(gap, steps(5)), set(letterSpacing, 5)),
  ...edit(
    "cn-select-item-indicator",
    set(height, steps(6)),
    set(textColor, color("chart-1"))
  ),
  ...edit(
    "cn-select-separator",
    set(height, pixels(3)),
    set(backgroundColor, color("primary", 50))
  ),
  ...edit(
    "cn-select-scroll-up-button",
    set(verticalPadding, steps(2.5)),
    set(backgroundColor, color("accent"), "hover")
  ),
  ...edit(
    "cn-select-scroll-down-button",
    set(textColor, color("chart-3")),
    set(textColor, color("chart-1"), "hover", "dark")
  ),
})
