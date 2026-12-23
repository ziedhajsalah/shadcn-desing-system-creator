import { toPixels } from "@/domain/pixels"
import { PIXELS } from "@/editor/controls/number-control"
import { useSharedToken } from "@/editor/state/use-editable-value"
import { lengthToPixels, pixelsToLength } from "@/properties/length"
import type { Length } from "@/properties/length"
import { readPixels } from "../read-number"
import { NumberLine } from "./number-line"
import type { PropertyControlProps } from "./property-control"

/** Enough for every size of the v1 components. More can be typed. */
const SLIDER_MAX = 64

const FIELD = { min: 0, max: 999, step: 1 }

/** A size in pixels, which is saved as a step of the theme's spacing if it is one. */
export function LengthControl({
  value,
  inherited,
  onChange,
  ...line
}: PropertyControlProps<Length>) {
  const { value: spacing } = useSharedToken("spacing")
  const inPixels = (length: Length | null) =>
    length && lengthToPixels(length, spacing)
  // Tailwind's own half steps, so that a drag stops at sizes that fit the rest.
  const step = (toPixels(spacing) ?? 4) / 2
  return (
    <NumberLine
      {...line}
      unit={PIXELS}
      value={inPixels(value)}
      inherited={inPixels(inherited)}
      sliderRange={{ min: 0, max: SLIDER_MAX, step }}
      fieldRange={FIELD}
      read={readPixels}
      onChange={(pixels) =>
        onChange(pixels === null ? null : pixelsToLength(pixels, spacing))
      }
    />
  )
}
