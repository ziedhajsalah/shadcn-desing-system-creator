import { useId } from "react"
import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { CopyButton } from "./copy-button"

interface CopyFieldProps {
  /** What to do with the text, such as "Run this in your project". */
  readonly label: ReactNode
  readonly description?: ReactNode
  readonly text: string
  /** What the button says, such as "Copy command". */
  readonly copyLabel: string
  /** For text that has lines of its own, such as CSS. */
  readonly keepLines?: boolean
}

/** Text to take along: copied with one click, or selected by hand. */
export function CopyField({
  label,
  description,
  text,
  copyLabel,
  keepLines = false,
}: CopyFieldProps) {
  const id = useId()
  return (
    <div className="grid grid-cols-1 gap-2">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <Label htmlFor={id}>{label}</Label>
        <CopyButton key={text} label={copyLabel} text={text} />
      </div>
      {description && (
        <p id={`${id}-description`} className="text-muted-foreground">
          {description}
        </p>
      )}
      <Textarea
        id={id}
        readOnly
        aria-describedby={description ? `${id}-description` : undefined}
        rows={1}
        wrap={keepLines ? "off" : "soft"}
        className={cn(
          "max-h-40 min-h-0 resize-none font-mono text-xs/relaxed md:text-xs/relaxed",
          !keepLines && "break-all"
        )}
        value={text.trimEnd()}
        onFocus={(event) => event.target.select()}
      />
    </div>
  )
}
