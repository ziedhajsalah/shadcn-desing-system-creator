import { backgroundColor } from "@/properties/background-color"
import { borderColor } from "@/properties/border-color"
import { borderWidth } from "@/properties/border-width"
import { fontSize } from "@/properties/font-size"
import { height } from "@/properties/height"
import { horizontalPadding } from "@/properties/horizontal-padding"
import { opacity } from "@/properties/opacity"
import { ringColor } from "@/properties/ring-color"
import { ringWidth } from "@/properties/ring-width"
import { textColor } from "@/properties/text-color"
import { color, pixels, set, setEither, steps } from "./change"
import type { RuleEdits } from "./change"

/** Input's only rule. */
export const input: RuleEdits = (edit) => ({
  ...edit(
    "cn-input",
    setEither(height, [steps(10), steps(12)]),
    set(horizontalPadding, pixels(14)),
    // The control replaces `text-base` and `md:text-sm` with one size.
    set(fontSize, { pixels: 15, lineHeight: "6" }),
    set(backgroundColor, color("muted", 50)),
    set(backgroundColor, color("transparent"), "default", "dark"),
    set(borderColor, color("chart-2"), "hover"),
    setEither(ringWidth, [2, 1], "focus"),
    set(ringColor, color("chart-1", 70), "focus"),
    set(opacity, 35, "disabled"),
    set(borderWidth, 2, "invalid"),
    set(textColor, color("destructive"), "invalid", "dark")
  ),
})
