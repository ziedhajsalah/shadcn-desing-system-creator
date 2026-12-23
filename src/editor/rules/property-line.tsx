import { useId } from "react"
import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"
import { useEditGroup } from "@/editor/state/use-editable-value"
import { cn } from "@/lib/utils"
import type { ColorScheme } from "@/preview/protocol"
import { isCardSpacing } from "@/properties/card-spacing"
import { isCustom } from "@/properties/property-adapter"
import type { PropertyAdapter } from "@/properties/property-adapter"
import type { AnyProperty } from "@/properties/property-groups"
import { PROPERTY_CONTROLS } from "./controls/property-controls"
import { describeReading } from "./describe-reading"
import { RestoreButton } from "./restore-button"
import { useCardSpacing } from "./use-card-spacing"
import { useProperty } from "./use-property"
import type { RulePlace } from "./use-property"

interface PropertyLineProps {
  readonly property: AnyProperty
  readonly place: RulePlace
  /** The name for people and for screen readers. They can differ. */
  readonly label: ReactNode
  /** For the button, such as "Height" in "Reset Height". */
  readonly name: string
  readonly scheme: ColorScheme
}

/**
 * One value with its control. Dark text and a slider: the rule has a value. Grey:
 * it has none, and the control shows what the part looks like now, if that is
 * certain. A class in small letters: no control can show the value.
 */
export function PropertyLine({
  property,
  place,
  label,
  name,
  scheme,
}: PropertyLineProps) {
  const id = useId()
  const reading = useProperty(property as PropertyAdapter<unknown>, place)
  const group = useEditGroup()
  const Control = PROPERTY_CONTROLS[property.kind]

  const { value, inherited, isChanged, change, reset } = reading
  const words = describeReading(reading)
  const isSet = value !== null
  const shown = value ?? inherited?.value ?? null
  const spacing = useCardSpacing(shown, place.state)

  return (
    <div
      className={cn(
        "group/line grid items-center gap-x-2 gap-y-1",
        // Colours have short labels and long names.
        property.kind === "color"
          ? "grid-cols-[5rem_minmax(0,1fr)_1.5rem]"
          : "grid-cols-[6.75rem_minmax(0,1fr)_1.5rem]"
      )}
      onBlur={group.end}
    >
      <Label
        id={`${id}-label`}
        htmlFor={id}
        className={cn(
          "col-start-1 row-start-1 min-h-7 gap-1 text-xs",
          !isSet && "font-normal text-muted-foreground"
        )}
      >
        {label}
      </Label>
      <Control
        id={id}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
        value={isCustom(value) ? null : value}
        inherited={
          spacing ??
          (!inherited || isCustom(inherited.value) ? null : inherited.value)
        }
        emptyText={words.short}
        scheme={scheme}
        onChange={(next) => change(next, group)}
        onChangeEnd={group.end}
      />
      {isCustom(shown) && !isCardSpacing(shown) && (
        <code
          aria-hidden
          className={cn(
            "col-span-2 col-start-2 text-xs wrap-anywhere",
            !isSet && "text-muted-foreground"
          )}
        >
          {shown.custom}
        </code>
      )}
      <RestoreButton
        name={name}
        isSet={isSet}
        isChanged={isChanged}
        controlId={id}
        onRemove={() => change(null)}
        onReset={reset}
      />
      <span id={`${id}-description`} className="sr-only">
        {words.long}
      </span>
    </div>
  )
}
