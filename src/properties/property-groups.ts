import { borderWidth } from "./border-width"
import { gap } from "./gap"
import { height } from "./height"
import { horizontalPadding } from "./horizontal-padding"
import { radius } from "./radius"
import { verticalPadding } from "./vertical-padding"

/** All properties with a visual control, in the order of the panel. */
export const PROPERTY_GROUPS = [
  {
    label: "Size",
    properties: [height, horizontalPadding, verticalPadding, gap],
  },
  { label: "Shape", properties: [radius, borderWidth] },
]

/** Any one of them. Its `kind` says which type its values have. */
export type AnyProperty = (typeof PROPERTY_GROUPS)[number]["properties"][number]

export const PROPERTIES: ReadonlyArray<AnyProperty> = PROPERTY_GROUPS.flatMap(
  ({ properties }): ReadonlyArray<AnyProperty> => properties
)
