import { useId } from "react"
import type { ReactNode } from "react"
import { PROPERTY_GROUPS } from "@/properties/property-groups"
import type { AnyProperty } from "@/properties/property-groups"
import type { PartState } from "@/properties/states"
import { elementRulesOf } from "./element-rules"
import type { FoundPart } from "./find-part"
import { PropertyRow } from "./property-row"

interface PropertyPanelProps extends FoundPart {
  readonly state: PartState
}

/** Every property of a part in one state. */
export function PropertyPanel({ component, part, state }: PropertyPanelProps) {
  const place = {
    ruleId: part.ruleId,
    state,
    element: elementRulesOf(component.parts, part),
  }
  return PROPERTY_GROUPS.map(({ label, properties }) => (
    <PropertyGroup key={label} label={label}>
      {properties.map((property: AnyProperty) => (
        <PropertyRow key={property.id} property={property} place={place} />
      ))}
    </PropertyGroup>
  ))
}

function PropertyGroup({
  label,
  children,
}: {
  readonly label: string
  readonly children: ReactNode
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="grid gap-1.5">
      <h3 id={id} className="text-sm font-medium">
        {label}
      </h3>
      {children}
    </section>
  )
}
