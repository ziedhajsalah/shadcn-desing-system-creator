import { SHADOW_STEPS } from "@/properties/shadow"
import type { ShadowStep } from "@/properties/shadow"
import type { Choice, PropertyControlProps } from "./property-control"
import { StepControl } from "./step-control"

const CHOICES = Object.entries(SHADOW_STEPS).map(
  ([id, label]): Choice<ShadowStep> => ({ id: id as ShadowStep, label })
)

export function ShadowControl(props: PropertyControlProps<ShadowStep>) {
  return <StepControl {...props} choices={CHOICES} />
}
