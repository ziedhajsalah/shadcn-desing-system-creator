import { MoonIcon } from "lucide-react"
import { useState } from "react"
import {
  useDesign,
  useDesignStore,
  useView,
} from "@/editor/state/editor-context"
import { inDark } from "@/properties/property-adapter"
import type { AnyProperty } from "@/properties/property-groups"
import { hasDarkValue } from "@/properties/states"
import type { PartState } from "@/properties/states"
import { classesOf } from "./class-lists"
import { PropertyLine } from "./property-line"
import { findNote } from "./property-notes"
import type { RulePlace } from "./use-property"

interface PropertyRowProps {
  readonly property: AnyProperty
  readonly place: RulePlace & { readonly state: PartState }
}

/** A property, with a second line if it looks different in dark mode. */
export function PropertyRow({ property, place }: PropertyRowProps) {
  const { catalog } = useDesignStore()
  const { ruleId, state } = place
  const previewScheme = useView(({ colorScheme }) => colorScheme)
  const note = useDesign((design) =>
    findNote(property, classesOf(design, catalog, ruleId), state)
  )
  const hasDark = useDesign((design) =>
    hasDarkValue(property, classesOf(design, catalog, ruleId), state)
  )
  // Stays when its value is removed, with the way back in it.
  const [showsDark, setShowsDark] = useState(hasDark)
  if (hasDark && !showsDark) setShowsDark(true)

  return (
    <div className="grid gap-1">
      <PropertyLine
        property={property}
        place={place}
        label={property.label}
        name={property.label}
        // With a line for dark, this one is only seen in light.
        scheme={showsDark ? "light" : previewScheme}
      />
      {showsDark && (
        <PropertyLine
          property={property}
          place={{ ...place, state: inDark(state) }}
          label={
            <>
              <MoonIcon aria-hidden className="ml-2 size-3" />
              <span>
                <span className="sr-only">{property.label} in </span>
                Dark
                <span className="sr-only"> mode</span>
              </span>
            </>
          }
          name={`${property.label} in dark mode`}
          scheme="dark"
        />
      )}
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </div>
  )
}
