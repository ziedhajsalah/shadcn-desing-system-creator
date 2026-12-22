import { useId } from "react"
import type { ReactNode } from "react"
import { FieldMessage, controlProps } from "./field-message"
import type { ControlProps, FieldText } from "./field-message"

/** The props of a field around a control that has the props `TControl`. */
export type FieldProps<TControl> = FieldText &
  Omit<TControl, keyof FieldText | keyof ControlProps>

/** A label above a control, and a hint or an error below it. */
export function Field({
  label,
  hint,
  error,
  children,
}: FieldText & {
  readonly children: (control: ControlProps) => ReactNode
}) {
  const id = useId()

  return (
    <div className="grid content-start gap-2">
      <label htmlFor={id} className="w-fit text-sm leading-none font-medium">
        {label}
      </label>
      {children(controlProps(id, { hint, error }))}
      <FieldMessage controlId={id} hint={hint} error={error} />
    </div>
  )
}
