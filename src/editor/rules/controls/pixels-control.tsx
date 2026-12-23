import { PIXELS } from "@/editor/controls/number-control"
import { readPixels } from "../read-number"
import { NumberLine } from "./number-line"
import type { PropertyControlProps } from "./property-control"

/** The width of a line. */
export function PixelsControl(props: PropertyControlProps<number>) {
  return (
    <NumberLine
      {...props}
      unit={PIXELS}
      sliderRange={{ min: 0, max: 8, step: 1 }}
      fieldRange={{ min: 0, max: 99, step: 1 }}
      read={readPixels}
    />
  )
}
