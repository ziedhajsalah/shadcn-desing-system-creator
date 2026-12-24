import { useId } from "react"
import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"
import type { NumberRange } from "@/domain/number-range"
import { toPixels, toRem } from "@/domain/pixels"
import type { EditableValue } from "@/editor/state/use-editable-value"
import { useEditGroup } from "@/editor/state/use-editable-value"
import { PIXELS } from "./number-control"
import type { NumberControlProps } from "./number-control"
import { NumberInput } from "./number-input"
import { NumberSlider } from "./number-slider"
import { ResetValueButton } from "./reset-value-button"

interface PixelControlProps {
  readonly label: string
  readonly description: ReactNode
  /** A length. It is saved in rem, as shadcn does. */
  readonly editable: EditableValue
  readonly range: NumberRange
}

/** A slider and a number field for the same length. */
export function PixelControl({
  label,
  description,
  editable,
  range,
}: PixelControlProps) {
  const id = useId()
  const fieldId = `${id}-field`
  const group = useEditGroup()
  const control: NumberControlProps = {
    value: toPixels(editable.value),
    range,
    onChange: (pixels) => editable.change(toRem(pixels), group),
    onChangeEnd: group.end,
  }

  return (
    <div className="grid gap-2.5" onBlur={group.end}>
      <div className="flex h-7 items-center gap-1">
        <Label id={`${id}-label`} htmlFor={fieldId}>
          {label}
          <span className="sr-only">in {PIXELS.name}</span>
        </Label>
        {/* What the CSS will hold. It can be more than the field can show. */}
        <code
          className="mr-auto min-w-0 truncate px-1 text-xs text-muted-foreground"
          title={editable.value}
        >
          {editable.value}
        </code>
        <ResetValueButton
          label={label}
          editable={editable}
          controlId={fieldId}
        />
        <NumberInput
          id={fieldId}
          unit={PIXELS}
          descriptionId={`${id}-description`}
          {...control}
        />
      </div>
      <NumberSlider labelId={`${id}-label`} {...control} />
      <p id={`${id}-description`} className="text-xs text-muted-foreground">
        {description}
      </p>
    </div>
  )
}
