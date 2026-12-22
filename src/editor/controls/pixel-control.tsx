import { NumberField } from "@base-ui/react/number-field"
import { useId } from "react"
import type { KeyboardEvent, ReactNode } from "react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { toPixels, toRange, toRem } from "@/domain/pixels"
import type { PixelRange } from "@/domain/pixels"
import type { EditableValue } from "@/editor/state/use-editable-value"
import { useEditGroup } from "@/editor/state/use-editable-value"
import { ResetValueButton } from "./reset-value-button"

interface PixelControlProps {
  readonly label: string
  readonly description: ReactNode
  /** A length. It is saved in rem, as shadcn does. */
  readonly editable: EditableValue
  readonly range: PixelRange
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
  const pixels = toPixels(editable.value)
  const { min, max, step } = range
  const steps = { min, max, step, largeStep: step * 4 }

  function change(next: number) {
    editable.change(toRem(toRange(next, range)), group)
  }

  /** An arrow key commits on every repeat. Holding it down is one step. */
  function commit(_: unknown, { reason }: { readonly reason: string }) {
    if (reason !== "keyboard") group.end()
  }

  return (
    <div className="grid gap-2.5" onBlur={group.end}>
      <div className="flex h-7 items-center gap-1">
        <Label id={`${id}-label`} htmlFor={fieldId}>
          {label}
          <span className="sr-only">in pixels</span>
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
        <NumberField.Root
          id={fieldId}
          value={pixels}
          {...steps}
          smallStep={step}
          // CSS writes 4.5 and not 4,5, whatever the language of the browser.
          locale="en"
          format={{ maximumFractionDigits: 2, useGrouping: false }}
          onValueChange={(next) => {
            // Null while the field is empty. The last value stays until then.
            if (next !== null) change(next)
          }}
          onValueCommitted={commit}
        >
          <InputGroup className="h-7 w-20">
            <NumberField.Input
              render={<InputGroupInput />}
              aria-describedby={`${id}-description`}
              className="tabular-nums"
              onKeyDown={commitOnEnter}
              onKeyUp={({ key }) => {
                if (key === "ArrowUp" || key === "ArrowDown") group.end()
              }}
            />
            <InputGroupAddon align="inline-end">px</InputGroupAddon>
          </InputGroup>
        </NumberField.Root>
      </div>

      <Slider
        aria-labelledby={`${id}-label`}
        // A list, because the slider gets one thumb for each value in it.
        value={[pixels ?? min]}
        {...steps}
        onValueChange={(next) => {
          const [value = min] = [next].flat()
          change(value)
        }}
        onValueCommitted={commit}
        onKeyUp={group.end}
      />

      <p id={`${id}-description`} className="text-xs text-muted-foreground">
        {description}
      </p>
    </div>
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
