import type { NumberRange } from "@/domain/number-range"
import { formatColor } from "@/domain/color/format-color"
import { readColor } from "@/domain/color/read-color"
import type { Shadow } from "@/domain/shadow/shadow"
import {
  hasOneColor,
  shadowBlur,
  shadowColor,
  shadowDistance,
  shadowOpacity,
  shadowSideways,
  shadowSpread,
} from "@/domain/shadow/shadow-properties"
import type { ShadowProperty } from "@/domain/shadow/shadow-properties"
import { ColorField } from "@/editor/color/color-field"
import { PERCENT, PIXELS } from "@/editor/controls/number-control"
import type { Unit } from "@/editor/controls/number-control"
import { NumberRow } from "@/editor/controls/number-row"
import { usePropertyChange } from "./use-property-change"

interface NumberProperty {
  readonly label: string
  readonly property: ShadowProperty<number>
  readonly unit: Unit
  /** Wide enough for twice Tailwind's largest shadow. More works as CSS. */
  readonly range: NumberRange
}

const NUMBER_PROPERTIES: ReadonlyArray<NumberProperty> = [
  {
    label: "Distance",
    property: shadowDistance,
    unit: PIXELS,
    range: { min: 0, max: 48, step: 1 },
  },
  {
    label: "Sideways",
    property: shadowSideways,
    unit: PIXELS,
    range: { min: -24, max: 24, step: 1 },
  },
  {
    label: "Blur",
    property: shadowBlur,
    unit: PIXELS,
    range: { min: 0, max: 64, step: 1 },
  },
  {
    label: "Spread",
    property: shadowSpread,
    unit: PIXELS,
    range: { min: -16, max: 16, step: 1 },
  },
  {
    label: "Opacity",
    property: shadowOpacity,
    unit: PERCENT,
    range: { min: 0, max: 100, step: 1 },
  },
]

interface ShadowControlsProps {
  readonly shadow: Shadow
  readonly startShadow: Shadow
  readonly onChange: (shadow: Shadow) => void
  readonly onChangeEnd: () => void
}

/** Changes all layers of a shadow together, as if it were one. */
export function ShadowControls({
  shadow,
  startShadow,
  onChange,
  onChangeEnd,
}: ShadowControlsProps) {
  const changeProperty = usePropertyChange({ shadow, startShadow, onChange })
  return (
    <>
      <div className="grid gap-2">
        {NUMBER_PROPERTIES.map(({ label, property, unit, range }) => (
          <NumberRow
            key={label}
            label={label}
            unit={unit}
            value={property.read(shadow)}
            range={range}
            onChange={(value) => changeProperty(property, value)}
            onChangeEnd={onChangeEnd}
          />
        ))}
        <p className="text-xs text-muted-foreground">
          More distance and more blur lift it higher above the page. Without
          blur, the edge is hard.
        </p>
      </div>
      <div className="grid gap-1.5">
        <ColorField
          label="Colour"
          value={formatColor(shadowColor.read(shadow))}
          startingValue={formatColor(shadowColor.read(startShadow))}
          onChange={(text) => {
            const color = readColor(text)
            if (color.ok) changeProperty(shadowColor, color.value)
          }}
          onChangeEnd={onChangeEnd}
        />
        {!hasOneColor(shadow) && (
          <p className="text-xs text-muted-foreground">
            This shadow has more than one colour. A new colour replaces them
            all.
          </p>
        )}
      </div>
    </>
  )
}
