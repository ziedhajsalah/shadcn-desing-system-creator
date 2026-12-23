import { PERCENT } from "@/editor/controls/number-control"
import type { ColorValue } from "@/properties/color"
import { readPercent } from "../read-number"
import { ColorSelect } from "./color-select"
import { MainLine } from "./line-layout"
import { NumberLine } from "./number-line"
import type { PropertyControlProps } from "./property-control"

const OPACITY = { min: 0, max: 100, step: 1 }

/**
 * A colour of the theme, so that light and dark stay in sync, and how much of it
 * is seen.
 */
export function ColorControl({
  id,
  labelId,
  descriptionId,
  value,
  inherited,
  emptyText,
  scheme,
  onChange,
  onChangeEnd,
}: PropertyControlProps<ColorValue>) {
  const opacityId = `${id}-opacity`
  return (
    <>
      <MainLine>
        <ColorSelect
          id={id}
          labelId={labelId}
          descriptionId={descriptionId}
          value={value}
          inherited={inherited}
          emptyText={emptyText}
          scheme={scheme}
          onChange={(color) => {
            const opacity = value && "opacity" in value ? value.opacity : 100
            onChange(color === "transparent" ? { color } : { color, opacity })
            onChangeEnd()
          }}
        />
      </MainLine>
      {value && value.color !== "transparent" && (
        <NumberLine
          id={opacityId}
          labelId={`${labelId} ${opacityId}-label`}
          descriptionId={descriptionId}
          subLabel={
            <label id={`${opacityId}-label`} htmlFor={opacityId}>
              Opacity
            </label>
          }
          unit={PERCENT}
          value={value.opacity}
          inherited={100}
          emptyText={emptyText}
          sliderRange={OPACITY}
          fieldRange={OPACITY}
          read={readPercent}
          // Without a number, nothing says that it is see-through.
          onChange={(opacity) =>
            onChange({ ...value, opacity: opacity ?? 100 })
          }
          onChangeEnd={onChangeEnd}
        />
      )}
    </>
  )
}
