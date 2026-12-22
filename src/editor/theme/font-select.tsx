import { useId } from "react"
import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { readFontChoice } from "@/domain/font-choice"
import { ResetValueButton } from "@/editor/controls/reset-value-button"
import { useDesignStore, useView } from "@/editor/state/editor-context"
import type { EditableValue } from "@/editor/state/use-editable-value"
import { hasOption } from "./font-options"
import type { FontOptionGroup } from "./font-options"

interface FontSelectProps {
  readonly label: string
  readonly description: ReactNode
  readonly editable: EditableValue
  readonly options: ReadonlyArray<FontOptionGroup>
}

/**
 * Chooses the value of one font variable. The names are all in the editor's own
 * font: to show each in its own, the browser would have to download every font.
 */
export function FontSelect({
  label,
  description,
  editable,
  options,
}: FontSelectProps) {
  const id = useId()
  const { value } = editable
  const { fonts } = useDesignStore().catalog
  const choice = readFontChoice(value, fonts)
  const hasFailed = useView(({ failedFonts }) => failedFonts.has(value))

  // Such as a font from an older design. It stays until another one is chosen.
  const isListed = hasOption(options, value)
  const name = choice.kind === "catalog" ? choice.font.label : value
  const groups = isListed
    ? options
    : [
        { label: "From this design", items: [{ value, label: name }] },
        ...options,
      ]

  return (
    // As wide as the panel, also for a long value from the design.
    <div className="grid min-w-0 grid-cols-1 gap-2">
      <div className="flex h-6 items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        <ResetValueButton label={label} editable={editable} controlId={id} />
      </div>
      <Select
        // For the closed select, where a long value ends in dots.
        items={groups
          .flatMap(({ items }) => items)
          .map((option) => ({
            value: option.value,
            label: <span className="truncate">{option.label}</span>,
          }))}
        value={value}
        onValueChange={(next) => {
          if (next !== null) editable.change(next)
        }}
      >
        <SelectTrigger
          id={id}
          className="w-full"
          aria-describedby={`${id}-description`}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {groups.map((group) => (
            <SelectGroup key={group.label ?? ""}>
              {group.label && <SelectLabel>{group.label}</SelectLabel>}
              {group.items.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <span className="wrap-anywhere whitespace-normal">
                    {option.label}
                  </span>
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
      <div
        id={`${id}-description`}
        className="space-y-1 text-xs text-muted-foreground"
      >
        <p>{description}</p>
        {!isListed && choice.kind === "other" && (
          <p className="text-foreground">
            This font is not in the list. It only shows on computers that have
            it.
          </p>
        )}
        {/* Always there: screen readers only announce text that is added to it. */}
        <div role="status" className="text-destructive">
          {hasFailed &&
            "This font did not load, so the preview shows another one. The design still uses it."}
        </div>
      </div>
    </div>
  )
}
