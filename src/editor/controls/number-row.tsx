import { useId } from "react"
import { Label } from "@/components/ui/label"
import type { NumberControlProps, Unit } from "./number-control"
import { NumberInput } from "./number-input"
import { NumberSlider } from "./number-slider"

interface NumberRowProps extends NumberControlProps {
  /** One short word, because it shares the line with the slider. */
  readonly label: string
  readonly unit: Unit
}

/** A slider and a number field on one line, for a panel with many of them. */
export function NumberRow({ label, unit, ...control }: NumberRowProps) {
  const id = useId()
  const fieldId = `${id}-field`
  return (
    <div
      className="grid grid-cols-[4.25rem_minmax(0,1fr)_auto] items-center gap-2.5"
      onBlur={control.onChangeEnd}
    >
      <Label id={`${id}-label`} htmlFor={fieldId}>
        {label}
        <span className="sr-only">in {unit.name}</span>
      </Label>
      <NumberSlider labelId={`${id}-label`} {...control} />
      <NumberInput id={fieldId} unit={unit} {...control} />
    </div>
  )
}
