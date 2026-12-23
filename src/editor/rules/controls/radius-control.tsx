import { PIXELS } from "@/editor/controls/number-control"
import { useSharedToken } from "@/editor/state/use-editable-value"
import { RADIUS_STEPS } from "@/properties/radius"
import type { Radius, RadiusStep } from "@/properties/radius"
import { radiusToPixels } from "@/properties/radius-pixels"
import { readPixels } from "../read-number"
import { ChoiceSelect } from "./choice-select"
import { MainLine, OptionalLine } from "./line-layout"
import { NumberLine } from "./number-line"
import type { Choice, PropertyControlProps } from "./property-control"

/** The choice for a size that is no step. No step of Tailwind has this name. */
const OTHER = "other-size"
/** The choice for a step with a limit, which has none of Tailwind's names either. */
const LIMITED = "limited-step"

type ChoiceId = RadiusStep | typeof OTHER | typeof LIMITED

const STEPS = Object.entries(RADIUS_STEPS).map(([id, label]) => ({
  id: id as RadiusStep,
  label,
}))

/**
 * Has the steps by name, because they follow the theme's radius. "Other size" adds
 * a line with a number, which starts at the size of the step before. A step with a
 * limit can be kept or left, but only "Reset" brings it back.
 */
export function RadiusControl({
  value,
  inherited,
  emptyText,
  onChange,
  onChangeEnd,
  descriptionId,
  ...ids
}: PropertyControlProps<Radius>) {
  const { value: themeRadius } = useSharedToken("radius")
  const current = value ?? inherited
  const limit = current && "step" in current ? current.limit : undefined
  const limitId = `${ids.id}-limit`

  const choices = STEPS.flatMap(
    ({ id: step, label }): Array<Choice<ChoiceId>> => {
      const pixels = radiusToPixels({ step }, themeRadius)
      const hint = pixels === null ? null : `${pixels} px`
      const choice = { id: step, label, hint }
      if (!value || !("limit" in value) || value.step !== step) return [choice]
      const limited = `${label}, at most ${value.limit} px`
      return [choice, { id: LIMITED, label: limited, shortLabel: label }]
    }
  )

  return (
    <>
      <MainLine>
        <ChoiceSelect
          {...ids}
          descriptionId={
            limit === undefined ? descriptionId : `${descriptionId} ${limitId}`
          }
          choices={[...choices, { id: OTHER, label: "Other size" }]}
          value={value && choiceIdOf(value)}
          placeholder={inherited ? nameOf(inherited) : emptyText}
          onChange={(id) => {
            // Only there while it is chosen.
            if (id === LIMITED) return
            const pixels = current && radiusToPixels(current, themeRadius)
            onChange(id === OTHER ? { pixels: pixels ?? 0 } : { step: id })
            onChangeEnd()
          }}
        />
      </MainLine>
      {limit !== undefined && (
        <p id={limitId} className="col-start-2 text-xs text-muted-foreground">
          At most {limit} px
        </p>
      )}
      {value && "pixels" in value && (
        <OptionalLine mainId={ids.id}>
          <NumberLine
            {...ids}
            id={`${ids.id}-pixels`}
            descriptionId={descriptionId}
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
        </OptionalLine>
      )}
    </>
  )
}

function choiceIdOf(radius: Radius): ChoiceId {
  if ("pixels" in radius) return OTHER
  return radius.limit === undefined ? radius.step : LIMITED
}

function nameOf(radius: Radius): string {
  return "step" in radius ? RADIUS_STEPS[radius.step] : `${radius.pixels} px`
}
