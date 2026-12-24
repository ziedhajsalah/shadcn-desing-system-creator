import { backgroundColor } from "@/properties/background-color"
import { borderColor } from "@/properties/border-color"
import { borderWidth } from "@/properties/border-width"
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

/** Every rule of Button, changed as a person does it in the panel. */
export const button: RuleEdits = (edit) => ({
  ...edit(
    "cn-button",
    setEither(radius, [{ step: "2xl" }, { step: "4xl" }]),
    set(borderWidth, 2),
    set(fontWeight, "bold"),
    set(letterSpacing, 5),
    set(opacity, 30, "disabled"),
    set(opacity, 65, "disabled", "dark"),
    set(ringWidth, 5, "focus"),
    set(ringColor, color("chart-1", 60), "focus"),
    set(ringColor, color("chart-2"), "focus", "dark")
  ),

  ...edit(
    "cn-button-variant-default",
    set(backgroundColor, color("chart-3")),
    set(backgroundColor, color("chart-1"), "default", "dark"),
    set(backgroundColor, color("chart-4", 90), "hover"),
    set(textColor, color("background"))
  ),
  ...edit(
    "cn-button-variant-outline",
    set(borderColor, color("primary", 40)),
    set(borderColor, color("primary", 70), "default", "dark"),
    setEither(backgroundColor, [null, color("muted", 50)], "default", "dark"),
    set(textColor, color("primary", 33.3), "open"),
    set(shadow, "md")
  ),
  ...edit(
    "cn-button-variant-secondary",
    set(backgroundColor, color("accent", 50), "hover"),
    set(textColor, null),
    set(fontWeight, "normal"),
    set(opacity, 80)
  ),
  ...edit(
    "cn-button-variant-ghost",
    set(shadow, "lg", "hover"),
    set(backgroundColor, color("transparent"), "open"),
    set(backgroundColor, color("ring", 20), "hover", "dark"),
    set(borderWidth, 4, "invalid")
  ),
  ...edit(
    "cn-button-variant-destructive",
    set(backgroundColor, color("destructive")),
    set(textColor, color("background")),
    set(backgroundColor, color("destructive", 75), "hover", "dark"),
    set(borderColor, color("foreground"), "focus"),
    set(opacity, 0, "invalid", "dark")
  ),
  ...edit(
    "cn-button-variant-link",
    set(textColor, color("chart-5")),
    set(textColor, color("chart-1"), "hover", "dark"),
    set(letterSpacing, -2.5)
  ),

  ...edit(
    "cn-button-size-default",
    set(height, steps(11)),
    set(horizontalPadding, pixels(22)),
    set(gap, steps(3))
  ),
  ...edit(
    "cn-button-size-xs",
    // Its radius has a limit at the start.
    setEither(radius, [{ step: "sm" }, { step: "md" }]),
    set(fontSize, { pixels: 11, lineHeight: null }),
    set(height, null),
    set(verticalPadding, steps(1))
  ),
  ...edit(
    "cn-button-size-sm",
    set(height, pixels(30)),
    set(horizontalPadding, steps(6)),
    set(horizontalPadding, steps(8), "focus"),
    set(gap, steps(0))
  ),
  ...edit(
    "cn-button-size-lg",
    set(height, steps(13.5)),
    set(fontSize, { step: "lg", lineHeight: "6" }),
    set(radius, { pixels: 20 })
  ),
  // These are square, and stay square.
  ...edit(
    "cn-button-size-icon",
    set(height, steps(11)),
    set(height, steps(12), "hover")
  ),
  ...edit(
    "cn-button-size-icon-xs",
    set(height, pixels(22)),
    set(radius, { step: "full" })
  ),
  // This one keeps the limit of its radius.
  ...edit(
    "cn-button-size-icon-sm",
    set(height, steps(7.25)),
    set(height, steps(9), "default", "dark")
  ),
  ...edit(
    "cn-button-size-icon-lg",
    set(height, null),
    set(horizontalPadding, steps(5)),
    set(borderWidth, 0)
  ),
})
