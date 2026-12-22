import { useId } from "react"
import type { ComponentProps } from "react"
import { Checkbox } from "@/catalog/2026-12/preview/checkbox"
import { FieldMessage, controlProps } from "./field-message"
import type { FieldText } from "./field-message"

type CheckboxFieldProps = FieldText &
  Pick<ComponentProps<typeof Checkbox>, "defaultChecked" | "disabled">

/**
 * A checkbox with its label beside it. The group has the name that shadcn's own
 * Field gives it: Checkbox's rule needs it to fade a disabled checkbox.
 */
export function CheckboxField({
  label,
  hint,
  error,
  ...checkbox
}: CheckboxFieldProps) {
  const id = useId()

  return (
    <div className="group/field flex items-start gap-3">
      <Checkbox {...checkbox} {...controlProps(id, { hint, error })} />
      <div className="grid gap-1">
        <label
          htmlFor={id}
          className="w-fit text-sm leading-tight font-medium group-has-disabled/field:opacity-50"
        >
          {label}
        </label>
        <FieldMessage controlId={id} hint={hint} error={error} />
      </div>
    </div>
  )
}
