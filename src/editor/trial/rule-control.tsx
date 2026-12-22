import { useId, useState } from "react"
import type { CatalogPart, RuleId } from "@/domain/catalog"
import type { CompileProblem, StyleRules } from "@/preview/preview-compiler"

interface RuleControlProps {
  /** What can be edited. Never empty. */
  readonly parts: readonly [CatalogPart, ...Array<CatalogPart>]
  readonly rules: StyleRules
  readonly problem: CompileProblem | null
  readonly onChange: (ruleId: RuleId, classes: string) => void
}

/** Edits the full class list of one rule at a time. */
export function RuleControl({
  parts,
  rules,
  problem,
  onChange,
}: RuleControlProps) {
  const id = useId()
  const [part, setPart] = useState(parts[0])
  const [typed, setTyped] = useState("")

  const classes = rules[part.ruleId] ?? ""
  // Rules hold single spaces. While someone types, show the spaces they typed.
  const text = singleSpaced(typed) === classes ? typed : classes
  const hasProblem = problem?.ruleId === part.ruleId

  return (
    <div className="grid grid-cols-1 gap-2">
      <label htmlFor={`${id}-part`}>Button rule</label>
      <select
        id={`${id}-part`}
        className="h-8 rounded-md border bg-background px-2"
        value={part.ruleId}
        onChange={(event) => {
          const next = parts.find(({ ruleId }) => ruleId === event.target.value)
          if (next) setPart(next)
        }}
      >
        {parts.map(({ ruleId, label }) => (
          <option key={ruleId} value={ruleId}>
            {label} ({ruleId})
          </option>
        ))}
      </select>

      <label htmlFor={`${id}-classes`}>Classes</label>
      <textarea
        id={`${id}-classes`}
        className="min-h-40 rounded-md border bg-background p-2 font-mono text-xs aria-invalid:border-destructive"
        spellCheck={false}
        autoCapitalize="off"
        value={text}
        aria-invalid={hasProblem}
        aria-describedby={`${id}-problem`}
        onChange={(event) => {
          setTyped(event.target.value)
          onChange(part.ruleId, singleSpaced(event.target.value))
        }}
      />

      <div id={`${id}-problem`} role="alert" className="text-destructive">
        {problem && (
          <p>
            {partLabel(parts, problem)}
            {problem.message} The preview still shows the last version that
            worked.
          </p>
        )}
      </div>
    </div>
  )
}

function singleSpaced(text: string): string {
  return text.trim().split(/\s+/).join(" ")
}

/** Says which rule to fix, because another one may be selected. */
function partLabel(
  parts: ReadonlyArray<CatalogPart>,
  { ruleId }: CompileProblem
): string {
  const part = parts.find((candidate) => candidate.ruleId === ruleId)
  return part ? `${part.label}: ` : ""
}
