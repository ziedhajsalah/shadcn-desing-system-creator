import { Select as SelectPrimitive } from "@base-ui/react/select"
import { useState } from "react"
import type { ReactNode } from "react"
import { Select, SelectContent } from "@/catalog/2026-12/preview/select"
import { PopupPlace } from "./held-open"
import { stayAsItIs } from "./stay-as-it-is"

interface HeldListProps {
  /** The value of the selected item. */
  readonly value?: string
  /** For the list itself. */
  readonly className?: string
  readonly children: ReactNode
}

// Base UI puts a list beside its trigger. This one has none, so the element around
// the list (its positioner) would stay in a corner of the window, transparent.
const ON_THE_PAGE =
  "[&_:has(>[data-slot=select-content])]:static! [&_:has(>[data-slot=select-content])]:opacity-100! [--anchor-width:100%]"

// Base UI's list has this prop, as its dialog does, but it is not in the types.
const NO_FOCUS = { initialFocus: false }

/**
 * The list of a select that is always open. It is in the page like any other
 * element, as wide as its place, and never takes the focus.
 */
export function HeldList({ value, className, children }: HeldListProps) {
  // A list that opens with a selected item scrolls to it and gives it the focus.
  // So this one opens without, and gets its value right after.
  const [selected, setSelected] = useState<string | null>(null)
  return (
    <PopupPlace className={ON_THE_PAGE}>
      {(place) => (
        <Select
          open
          modal={false}
          value={selected}
          onOpenChange={stayAsItIs}
          // It would move the focus too.
          highlightItemOnHover={false}
        >
          {/* SelectContent has its own portal, which goes into this one. */}
          <SelectPrimitive.Portal container={place}>
            <SelectContent
              {...NO_FOCUS}
              ref={(list) => {
                if (list && value !== undefined) setSelected(value)
              }}
              className={className}
              alignItemWithTrigger={false}
              finalFocus={false}
            >
              {children}
            </SelectContent>
          </SelectPrimitive.Portal>
        </Select>
      )}
    </PopupPlace>
  )
}
