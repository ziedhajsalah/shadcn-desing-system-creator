import { Fragment } from "react"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/catalog/2026-12/preview/select"
import { Field } from "./field"
import type { FieldProps } from "./field"

/** Not an interface, because Base UI's type for groups has an index signature. */
export type OptionGroup = {
  readonly label: string
  readonly items: ReadonlyArray<{
    readonly value: string
    readonly label: string
    readonly disabled?: boolean
  }>
}

interface SelectFieldControl {
  readonly groups: ReadonlyArray<OptionGroup>
  readonly defaultValue?: string
  readonly placeholder?: string
}

export function SelectField({
  label,
  hint,
  error,
  groups,
  defaultValue,
  placeholder,
}: FieldProps<SelectFieldControl>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(control) => (
        <Select items={groups} defaultValue={defaultValue}>
          <SelectTrigger className="w-full" {...control}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {groups.map((group, index) => (
              <Fragment key={group.label}>
                {index > 0 && <SelectSeparator />}
                <SelectGroup>
                  <SelectLabel>{group.label}</SelectLabel>
                  {group.items.map(({ value, label: name, disabled }) => (
                    <SelectItem key={value} value={value} disabled={disabled}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </Fragment>
            ))}
          </SelectContent>
        </Select>
      )}
    </Field>
  )
}
