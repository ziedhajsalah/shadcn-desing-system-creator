import type { KeyboardEvent } from "react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { toRange } from "@/domain/number-range"
import type { NumberRange } from "@/domain/number-range"
import { draftEvents, endTyping } from "@/editor/controls/draft-events"
import type { Unit } from "@/editor/controls/number-control"
import type { TextDraft } from "@/editor/controls/use-text-draft"
import { cn } from "@/lib/utils"
import type { TypedNumber } from "../read-number"

interface NumberTextFieldProps {
  readonly id: string
  readonly labelId: string
  readonly descriptionId: string
  readonly unit: Unit
  readonly range: NumberRange
  readonly draft: TextDraft
  /** Where the arrow keys start while the field is empty. */
  readonly inherited: number | null
  /** The same, when nothing is inherited. */
  readonly whenEmpty: number
  readonly isEmpty: boolean
  readonly read: (text: string) => TypedNumber
  readonly onChange: (value: number) => void
  readonly onChangeEnd: () => void
}

/**
 * A number that can also be missing. Unlike `NumberInput` it takes a unit, and it
 * waits until the person is done: the "4" on the way to "44" is no height.
 */
export function NumberTextField({
  id,
  labelId,
  descriptionId,
  unit,
  range,
  draft,
  inherited,
  whenEmpty,
  isEmpty,
  read,
  onChange,
  onChangeEnd,
}: NumberTextFieldProps) {
  const events = draftEvents(draft)

  function step(event: KeyboardEvent<HTMLInputElement>, direction: number) {
    event.preventDefault()
    const typed = read(draft.text)
    const current = typed.ok ? typed.value : null
    const size = range.step * (event.shiftKey ? 4 : 1)
    draft.cancel()
    endTyping(event.currentTarget)
    const from = current ?? inherited ?? whenEmpty
    onChange(toRange(from + direction * size, range))
  }

  return (
    <InputGroup className={cn("h-7 w-17 shrink-0", isEmpty && "border-dashed")}>
      <InputGroupInput
        id={id}
        aria-labelledby={`${labelId} ${id}-unit`}
        aria-describedby={descriptionId}
        aria-invalid={draft.problem !== null}
        autoComplete="off"
        className="tabular-nums"
        placeholder={inherited === null ? undefined : String(inherited)}
        value={draft.text}
        {...events}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp") step(event, 1)
          else if (event.key === "ArrowDown") step(event, -1)
          else events.onKeyDown(event)
        }}
        onKeyUp={({ key }) => {
          if (key === "ArrowUp" || key === "ArrowDown") onChangeEnd()
        }}
      />
      <InputGroupAddon align="inline-end">
        <span aria-hidden>{unit.symbol}</span>
        <span id={`${id}-unit`} className="sr-only">
          in {unit.name}
        </span>
      </InputGroupAddon>
    </InputGroup>
  )
}
