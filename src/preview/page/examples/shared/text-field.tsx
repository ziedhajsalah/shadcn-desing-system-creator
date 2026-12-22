import type { ComponentProps } from "react"
import { Input } from "@/catalog/2026-12/preview/input"
import { Field } from "./field"
import type { FieldProps } from "./field"
import { noAutofill } from "./no-autofill"

export function TextField({
  label,
  hint,
  error,
  ...input
}: FieldProps<ComponentProps<typeof Input>>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => <Input {...noAutofill} {...input} {...control} />}
    </Field>
  )
}
