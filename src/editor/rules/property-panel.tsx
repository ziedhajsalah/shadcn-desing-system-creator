import { useId } from "react"
import type { ReactNode } from "react"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { isOffered } from "@/properties/offered-properties"
import { PROPERTIES, PROPERTY_GROUPS } from "@/properties/property-groups"
import type { AnyProperty } from "@/properties/property-groups"
import { statesOf } from "@/properties/states"
import type { PartState } from "@/properties/states"
import { classesOf, startingClassesOf } from "./class-lists"
import { elementRulesOf } from "./element-rules"
import type { FoundPart } from "@/domain/find-part"
import { PropertyRow } from "./property-row"

interface PropertyPanelProps extends FoundPart {
  readonly state: PartState
}

/** Every property that a part can have, in one state. */
export function PropertyPanel({ component, part, state }: PropertyPanelProps) {
  const { ruleId } = part
  const { catalog } = useDesignStore()
  // As text, because a new list each time would look like a change.
  const offered = useDesign((design) => {
    const lists = [
      classesOf(design, catalog, ruleId),
      startingClassesOf(design, catalog, ruleId),
    ]
    return PROPERTIES.filter((property) =>
      isOffered(property, statesOf(ruleId), lists)
    )
      .map(({ id }) => id)
      .join(" ")
  }).split(" ")
  const place = {
    ruleId,
    state,
    element: elementRulesOf(component.parts, part),
  }
  return PROPERTY_GROUPS.map(({ label, properties }) => (
    <PropertyGroup key={label} label={label}>
      {properties
        .filter(({ id }) => offered.includes(id))
        .map((property: AnyProperty) => (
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
