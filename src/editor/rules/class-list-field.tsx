import { useId, useState } from "react"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { CatalogPart } from "@/domain/catalog"
import { ResetValueButton } from "@/editor/controls/reset-value-button"
import { useCompileProblem } from "@/editor/preview/compiled-design"
import { useEditGroup, useRule } from "@/editor/state/use-editable-value"

/** Edits the full class list of a part. */
export function ClassListField({ part }: { readonly part: CatalogPart }) {
  const id = useId()
  const rule = useRule(part.ruleId)
  const typing = useEditGroup()
  const problem = useCompileProblem()
  const [typed, setTyped] = useState("")

  // Rules hold single spaces. While someone types, show the spaces they typed.
  const text = singleSpaced(typed) === rule.value ? typed : rule.value
  const hasProblem = problem?.ruleId === part.ruleId

  return (
    <div className="grid gap-2">
      <div className="flex h-6 items-center justify-between">
        <Label htmlFor={id}>Classes</Label>
        <ResetValueButton label={part.label} editable={rule} controlId={id} />
      </div>
      <Textarea
        id={id}
        className="min-h-40 font-mono text-xs/relaxed md:text-xs/relaxed"
        spellCheck={false}
        autoCapitalize="off"
        value={text}
        aria-invalid={hasProblem}
        aria-describedby={`${id}-description`}
        onChange={(event) => {
          setTyped(event.target.value)
          rule.change(singleSpaced(event.target.value), typing)
        }}
        onBlur={typing.end}
      />
      <p id={`${id}-description`} className="text-xs text-muted-foreground">
        {hasProblem ? (
          <span className="text-destructive">{problem.message}</span>
        ) : (
          "Every Tailwind class of this part, with spaces between them."
        )}
      </p>
    </div>
  )
}

function singleSpaced(text: string): string {
  return text.trim().split(/\s+/).join(" ")
}
