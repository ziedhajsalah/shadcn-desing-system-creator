import { PERCENT } from "@/editor/controls/number-control"
import { readPercent } from "../read-number"
import { NumberLine } from "./number-line"
import type { NumberLineProps } from "./number-line"

const RANGE = { min: 0, max: 100, step: 1 }

/** How much of something is seen: of a whole part, or of a colour. */
export function OpacityControl(
  props: Omit<NumberLineProps, "unit" | "sliderRange" | "fieldRange" | "read">
) {
  return (
    <NumberLine
      {...props}
      unit={PERCENT}
      sliderRange={RANGE}
      fieldRange={RANGE}
      read={readPercent}
      whenEmpty={100}
    />
  )
}
