import { useCallback, useState } from "react"
import type { ReactNode } from "react"
import type { NumberRange } from "@/domain/number-range"
import type { Unit } from "@/editor/controls/number-control"
import { NumberSlider } from "@/editor/controls/number-slider"
import { useTextDraft } from "@/editor/controls/use-text-draft"
import type { TypedNumber } from "../read-number"
import { MainLine, SubLine } from "./line-layout"
import { NumberTextField } from "./number-text-field"
import type { PropertyControlProps } from "./property-control"

export interface NumberLineProps extends Pick<
  PropertyControlProps<number>,
  | "id"
  | "labelId"
  | "descriptionId"
  | "value"
  | "inherited"
  | "emptyText"
  | "onChange"
  | "onChangeEnd"
> {
  readonly unit: Unit
  /** What the slider offers. It grows if the value is larger. */
  readonly sliderRange: NumberRange
  /** What the field accepts. */
  readonly fieldRange: NumberRange
  readonly read: (text: string, range: NumberRange) => TypedNumber
  /**
   * What there is when nothing sets a value, so where the arrow keys start. Zero if
   * it is left out.
   */
  readonly whenEmpty?: number
  /** For a line below the first one of a control. Null for one without a label. */
  readonly subLabel?: ReactNode
}

/** A slider and a field for a number, or the reason why there is none. */
export function NumberLine({
  id,
  labelId,
  descriptionId,
  value,
  inherited,
  emptyText,
  unit,
  sliderRange,
  fieldRange,
  read,
  whenEmpty = 0,
  subLabel,
  onChange,
  onChangeEnd,
}: NumberLineProps) {
  const max = useLargest(Math.max(value ?? 0, sliderRange.max))
  const readField = (text: string) => read(text, fieldRange)
  const draft = useTextDraft({
    text: value === null ? "" : String(value),
    read: readField,
    onCommit: (next) => {
      // The same number can stand for another class, which should stay.
      if (next !== value) onChange(next)
      onChangeEnd()
    },
  })

  const controls = (
    <>
      {value === null ? (
        <span className="flex-1 truncate text-right text-xs text-muted-foreground">
          {emptyText}
        </span>
      ) : (
        <KeepFocus fallbackId={id}>
          <NumberSlider
            labelId={labelId}
            value={value}
            range={{ ...sliderRange, max }}
            onChange={onChange}
            onChangeEnd={onChangeEnd}
          />
        </KeepFocus>
      )}
      <NumberTextField
        id={id}
        labelId={labelId}
        descriptionId={descriptionId}
        unit={unit}
        range={fieldRange}
        draft={draft}
        inherited={inherited}
        whenEmpty={whenEmpty}
        isEmpty={value === null}
        read={readField}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />
    </>
  )

  return (
    <>
      {subLabel === undefined ? (
        <MainLine>{controls}</MainLine>
      ) : (
        <SubLine label={subLabel}>{controls}</SubLine>
      )}
      {draft.problem !== null && (
        <p
          role="alert"
          className="col-span-2 col-start-2 text-xs text-destructive"
        >
          {draft.problem}
        </p>
      )}
    </>
  )
}

/** The end of a slider must not move towards the thumb during a drag. */
function useLargest(value: number): number {
  const [largest, setLargest] = useState(value)
  if (value > largest) setLargest(value)
  return Math.max(value, largest)
}

/**
 * Undo can take the value away while its slider has the focus. Then the slider
 * goes, and the focus moves to the field.
 */
function KeepFocus({
  fallbackId,
  children,
}: {
  readonly fallbackId: string
  readonly children: ReactNode
}) {
  const keepFocus = useCallback(
    (element: HTMLDivElement) => () => {
      const hadFocus = element.contains(document.activeElement)
      if (hadFocus) document.getElementById(fallbackId)?.focus()
    },
    [fallbackId]
  )
  return (
    <div ref={keepFocus} className="min-w-0 flex-1">
      {children}
    </div>
  )
}
