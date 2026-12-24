import { FONT_WEIGHTS } from "@/properties/font-weight"
import type { FontWeight } from "@/properties/font-weight"
import type { Choice, PropertyControlProps } from "./property-control"
import { StepControl } from "./step-control"

const CHOICES = Object.entries(FONT_WEIGHTS).map(
  ([id, { label, weight }]): Choice<FontWeight> => ({
    id: id as FontWeight,
    label,
    hint: weight,
  })
)

export function FontWeightControl(props: PropertyControlProps<FontWeight>) {
  return <StepControl {...props} choices={CHOICES} />
}
