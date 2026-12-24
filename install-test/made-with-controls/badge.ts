import { backgroundColor } from "@/properties/background-color"
import { borderColor } from "@/properties/border-color"
import { borderWidth } from "@/properties/border-width"
import { fontSize } from "@/properties/font-size"
import { fontWeight } from "@/properties/font-weight"
import { height } from "@/properties/height"
import { horizontalPadding } from "@/properties/horizontal-padding"
import { letterSpacing } from "@/properties/letter-spacing"
import { opacity } from "@/properties/opacity"
import { radius } from "@/properties/radius"
import { ringWidth } from "@/properties/ring-width"
import { shadow } from "@/properties/shadow"
import { textColor } from "@/properties/text-color"
import { color, set, setEither, steps } from "./change"
import type { RuleEdits } from "./change"

/** The rules of Badge. */
export const badge: RuleEdits = (edit) => ({
  ...edit(
    "cn-badge",
    set(height, steps(7)),
    set(horizontalPadding, steps(3)),
    set(radius, { step: "md" }),
    set(fontSize, { step: "sm", lineHeight: null }),
    set(ringWidth, 1, "focus"),
    set(borderColor, color("chart-1"), "focus", "dark"),
    set(ringWidth, 4, "invalid")
  ),
  ...edit(
    "cn-badge-variant-default",
    set(backgroundColor, color("chart-4")),
    set(backgroundColor, color("chart-2", 60), "hover")
  ),
  ...edit(
    "cn-badge-variant-secondary",
    set(textColor, color("chart-5")),
    set(shadow, "sm", "hover")
  ),
  ...edit(
    "cn-badge-variant-destructive",
    set(backgroundColor, color("destructive", 30), "default", "dark"),
    set(opacity, 70, "hover", "dark")
  ),
  ...edit(
    "cn-badge-variant-outline",
    set(borderWidth, 2),
    set(borderColor, color("primary")),
    set(textColor, null, "hover")
  ),
  ...edit(
    "cn-badge-variant-ghost",
    set(letterSpacing, 5),
    setEither(backgroundColor, [null, color("muted", 50)], "hover", "dark")
  ),
  ...edit(
    "cn-badge-variant-link",
    set(fontWeight, "normal"),
    set(horizontalPadding, steps(0))
  ),
})
