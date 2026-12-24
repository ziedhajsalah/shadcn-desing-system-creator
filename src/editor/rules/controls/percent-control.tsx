import { PERCENT } from "@/editor/controls/number-control"
import { readLetterSpacing } from "../read-number"
import { NumberLine } from "./number-line"
import type { PropertyControlProps } from "./property-control"

/** Letter spacing: part of the font size, and it can be negative. */
export function PercentControl(props: PropertyControlProps<number>) {
  return (
    <NumberLine
      {...props}
      unit={PERCENT}
      sliderRange={{ min: -10, max: 20, step: 0.5 }}
      fieldRange={{ min: -50, max: 100, step: 0.5 }}
      read={readLetterSpacing}
    />
  )
}
