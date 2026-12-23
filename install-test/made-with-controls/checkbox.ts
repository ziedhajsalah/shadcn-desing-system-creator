import type { DesignSystem } from "@/domain/design-schema"
import { backgroundColor } from "@/properties/background-color"
import { borderColor } from "@/properties/border-color"
import { borderWidth } from "@/properties/border-width"
import { height } from "@/properties/height"
import { opacity } from "@/properties/opacity"
import { radius } from "@/properties/radius"
import { ringColor } from "@/properties/ring-color"
import { ringWidth } from "@/properties/ring-width"
import { textColor } from "@/properties/text-color"
import { color, edit, set, steps } from "./change"

/** The rules of Checkbox. */
export const checkbox: DesignSystem["rules"] = {
  ...edit(
    "cn-checkbox",
    set(height, steps(6)),
    set(radius, { step: "full" }),
    set(borderWidth, 2),
    set(borderColor, color("chart-2"), "hover"),
    set(ringColor, color("chart-1"), "focus"),
    set(opacity, 60, "disabled"),
    set(ringWidth, 1, "invalid"),
    set(backgroundColor, color("chart-3"), "selected"),
    set(backgroundColor, color("chart-5"), "selected", "dark")
  ),
  ...edit(
    "cn-checkbox-indicator",
    set(textColor, color("chart-1")),
    set(opacity, 50, "disabled")
  ),
}
