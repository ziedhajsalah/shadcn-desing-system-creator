import { NumberField } from "@base-ui/react/number-field"
import type { KeyboardEvent } from "react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { toRange } from "@/domain/number-range"
import { keySteps, unlessKeyboard } from "./number-control"
import type { NumberControlProps, Unit } from "./number-control"

interface NumberInputProps extends NumberControlProps {
  /** For its label. */
  readonly id: string
  readonly unit: Unit
  readonly descriptionId?: string
}

/** A text field for a number. The arrow keys change it too. */
export function NumberInput({
  id,
  unit,
  descriptionId,
  value,
  range,
  onChange,
  onChangeEnd,
}: NumberInputProps) {
  return (
    <NumberField.Root
      id={id}
      value={value}
      {...keySteps(range)}
      smallStep={range.step}
      // CSS writes 4.5 and not 4,5, whatever the language of the browser.
      locale="en"
      format={{ maximumFractionDigits: 2, useGrouping: false }}
      onValueChange={(next) => {
        // Null while the field is empty. The last value stays until then.
        if (next !== null) onChange(toRange(next, range))
      }}
      onValueCommitted={unlessKeyboard(onChangeEnd)}
    >
      <InputGroup className="h-7 w-20">
        <NumberField.Input
          render={<InputGroupInput />}
          aria-describedby={descriptionId}
          className="tabular-nums"
          onKeyDown={commitOnEnter}
          onKeyUp={({ key }) => {
            if (key === "ArrowUp" || key === "ArrowDown") onChangeEnd()
          }}
        />
        <InputGroupAddon align="inline-end">{unit.symbol}</InputGroupAddon>
      </InputGroup>
    </NumberField.Root>
  )
}

/** Leaving the field commits it, so Enter leaves it for a moment. */
function commitOnEnter({
  key,
  currentTarget,
}: KeyboardEvent<HTMLInputElement>) {
  if (key !== "Enter") return
  currentTarget.blur()
  currentTarget.focus()
  currentTarget.select()
}
