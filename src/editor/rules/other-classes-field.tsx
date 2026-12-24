import { useId, useState } from "react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Textarea } from "@/components/ui/textarea"
import type { RuleId } from "@/domain/catalog"
import { useCompileProblem } from "@/editor/preview/compiled-design"
import { useSettledProblem } from "@/editor/state/use-settled"
import { splitClassList } from "@/properties/class-list"
import { useOtherClasses } from "./use-other-classes"

const ITEM = "other-classes"

/** What no control shows, as text. Closed until someone or a problem opens it. */
export function OtherClassesField({ ruleId }: { readonly ruleId: RuleId }) {
  const id = useId()
  const others = useOtherClasses(ruleId)
  const compileProblem = useCompileProblem()
  const problem =
    compileProblem?.ruleId === ruleId ? compileProblem.message : null
  const refusal = useSettledProblem(others.refusal)
  const count = splitClassList(others.text).length

  const [isOpen, setOpen] = useState(problem !== null)
  const [lastProblem, setLastProblem] = useState(problem)
  if (problem !== lastProblem) {
    setLastProblem(problem)
    // Only a new problem opens it, so that it can be closed again.
    if (problem !== null && lastProblem === null) setOpen(true)
  }

  return (
    <Accordion
      value={isOpen ? [ITEM] : []}
      onValueChange={(open) => setOpen(open.includes(ITEM))}
    >
      <AccordionItem value={ITEM}>
        <AccordionTrigger className="items-center gap-2 py-1.5 **:data-[slot=accordion-trigger-icon]:ml-0">
          <span id={`${id}-label`}>Other classes</span>
          <span className="mr-auto text-xs font-normal text-muted-foreground tabular-nums">
            {count}
          </span>
        </AccordionTrigger>
        <AccordionContent className="-mx-1 grid gap-2 p-1">
          <Textarea
            id={id}
            aria-labelledby={`${id}-label`}
            aria-describedby={
              refusal === null
                ? `${id}-description`
                : `${id}-refusal ${id}-description`
            }
            aria-invalid={problem !== null || refusal !== null}
            className="min-h-24 font-mono text-xs/relaxed md:text-xs/relaxed"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            value={others.text}
            onChange={(event) => others.type(event.target.value)}
            onBlur={others.finish}
          />
          {refusal !== null && (
            // Not a <p>: the accordion puts a large space after those.
            <div
              id={`${id}-refusal`}
              role="alert"
              className="text-xs wrap-anywhere text-destructive"
            >
              {refusal} This class is not in the design.
            </div>
          )}
          <p
            id={`${id}-description`}
            className="text-xs wrap-anywhere text-muted-foreground"
          >
            {problem === null ? (
              "Tailwind classes that the controls above do not cover, with spaces between them. They are for all states."
            ) : (
              <span className="text-destructive">{problem}</span>
            )}
          </p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
