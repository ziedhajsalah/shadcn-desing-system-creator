import { backgroundColor } from "@/properties/background-color"
import { borderColor } from "@/properties/border-color"
import { fontSize } from "@/properties/font-size"
import { fontWeight } from "@/properties/font-weight"
import { gap } from "@/properties/gap"
import { height } from "@/properties/height"
import { horizontalPadding } from "@/properties/horizontal-padding"
import { opacity } from "@/properties/opacity"
import { radius } from "@/properties/radius"
import { ringWidth } from "@/properties/ring-width"
import { shadow } from "@/properties/shadow"
import { textColor } from "@/properties/text-color"
import { verticalPadding } from "@/properties/vertical-padding"
import { color, set, setEither, steps } from "./change"
import type { RuleEdits } from "./change"

/** The rules of Tabs. */
export const tabs: RuleEdits = (edit) => ({
  ...edit("cn-tabs", set(gap, steps(6))),
  ...edit(
    "cn-tabs-list",
    set(height, steps(12)),
    set(horizontalPadding, steps(2)),
    setEither(radius, [{ step: "2xl" }, { step: "4xl" }])
  ),
  ...edit(
    "cn-tabs-list-variant-default",
    set(backgroundColor, color("primary", 20)),
    set(backgroundColor, color("chart-2", 40), "default", "dark")
  ),
  ...edit(
    "cn-tabs-list-variant-line",
    set(gap, steps(4)),
    set(backgroundColor, color("accent"))
  ),
  ...edit(
    "cn-tabs-trigger",
    set(horizontalPadding, steps(5)),
    setEither(fontWeight, ["semibold", "bold"]),
    set(textColor, color("chart-3"), "hover"),
    set(ringWidth, 1, "focus"),
    set(opacity, 30, "disabled"),
    set(backgroundColor, color("primary"), "selected"),
    set(textColor, color("primary-foreground"), "selected"),
    set(shadow, "lg", "selected"),
    set(borderColor, color("chart-1"), "selected", "dark")
  ),
  ...edit(
    "cn-tabs-content",
    set(verticalPadding, steps(3)),
    set(fontSize, { step: "base", lineHeight: null }),
    set(ringWidth, 2, "focus")
  ),
})
