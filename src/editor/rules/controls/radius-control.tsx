import { PIXELS } from "@/editor/controls/number-control"
import { useSharedToken } from "@/editor/state/use-editable-value"
import { RADIUS_STEPS } from "@/properties/radius"
import type { Radius, RadiusStep } from "@/properties/radius"
import { radiusToPixels } from "@/properties/radius-pixels"
import { readPixels } from "../read-number"
import { ChoiceSelect } from "./choice-select"
import { MainLine } from "./line-layout"
import { NumberLine } from "./number-line"
import type { Choice, PropertyControlProps } from "./property-control"

/** The choice for a size that is no step. No step of Tailwind has this name. */
const OTHER = "other-size"

/**
 * Has the steps by name, because they follow the theme's radius. "Other size" adds
 * a line with a number, which starts at the size of the step before.
 */
export function RadiusControl({
  value,
  inherited,
  emptyText,
  onChange,
  onChangeEnd,
  ...ids
}: PropertyControlProps<Radius>) {
  const { value: themeRadius } = useSharedToken("radius")
  const pixelsOf = (radius: Radius) =>
    "pixels" in radius
      ? radius.pixels
      : radiusToPixels(radius.step, themeRadius)

  const steps = Object.entries(RADIUS_STEPS).map(
    ([id, label]): Choice<RadiusStep> => {
      const step = id as RadiusStep
      const pixels = radiusToPixels(step, themeRadius)
      return { id: step, label, hint: pixels === null ? null : `${pixels} px` }
    }
  )
  const current = value ?? inherited

  return (
    <>
      <MainLine>
        <ChoiceSelect
          {...ids}
          choices={[...steps, { id: OTHER, label: "Other size" }]}
          value={value && ("step" in value ? value.step : OTHER)}
          placeholder={inherited ? nameOf(inherited) : emptyText}
          onChange={(id) => {
            onChange(
              id === OTHER
                ? { pixels: (current && pixelsOf(current)) ?? 0 }
                : { step: id }
            )
            onChangeEnd()
          }}
        />
      </MainLine>
      {value && "pixels" in value && (
        <NumberLine
          {...ids}
          id={`${ids.id}-pixels`}
          subLabel={null}
          unit={PIXELS}
          value={value.pixels}
          inherited={null}
          emptyText={emptyText}
          sliderRange={{ min: 0, max: 32, step: 1 }}
          fieldRange={{ min: 0, max: 999, step: 1 }}
          read={readPixels}
          onChange={(pixels) => onChange(pixels === null ? null : { pixels })}
          onChangeEnd={onChangeEnd}
        />
      )}
    </>
  )
}

function nameOf(radius: Radius): string {
  return "step" in radius ? RADIUS_STEPS[radius.step] : `${radius.pixels} px`
}
