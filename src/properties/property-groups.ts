import { backgroundColor } from "./background-color"
import { borderColor } from "./border-color"
import { borderWidth } from "./border-width"
import { fontSize } from "./font-size"
import { fontWeight } from "./font-weight"
import { gap } from "./gap"
import { height } from "./height"
import { horizontalPadding } from "./horizontal-padding"
import { letterSpacing } from "./letter-spacing"
import { radius } from "./radius"
import { ringColor } from "./ring-color"
import { ringWidth } from "./ring-width"
import { shadow } from "./shadow"
import { textColor } from "./text-color"
import { verticalPadding } from "./vertical-padding"

/** All properties with a visual control, in the order of the panel. */
export const PROPERTY_GROUPS = [
  {
    label: "Size",
    properties: [height, horizontalPadding, verticalPadding, gap],
  },
  { label: "Shape", properties: [radius, borderWidth] },
  { label: "Colour", properties: [backgroundColor, textColor, borderColor] },
  { label: "Type", properties: [fontSize, fontWeight, letterSpacing] },
  { label: "Effects", properties: [shadow, ringWidth, ringColor] },
]

/** Any one of them. Its `kind` says which type its values have. */
export type AnyProperty = (typeof PROPERTY_GROUPS)[number]["properties"][number]

export const PROPERTIES: ReadonlyArray<AnyProperty> = PROPERTY_GROUPS.flatMap(
  ({ properties }): ReadonlyArray<AnyProperty> => properties
)
