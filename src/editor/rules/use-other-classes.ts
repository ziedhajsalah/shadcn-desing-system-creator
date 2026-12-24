import { useState } from "react"
import type { RuleId } from "@/domain/catalog"
import { findClassProblem } from "@/domain/classes/find-class-problem"
import { useEditGroup, useRule } from "@/editor/state/use-editable-value"
import { splitClassList } from "@/properties/class-list"
import type { ClassList } from "@/properties/class-list"
import { readOtherClasses, writeOtherClasses } from "@/properties/other-classes"
import { statesOf } from "@/properties/states"

interface OtherClasses {
  /** What the field shows: while someone types, exactly what they typed. */
  readonly text: string
  /**
   * Why a class in the field is not in the design, for people. Null if they all
   * are.
   */
  readonly refusal: string | null
  readonly type: (text: string) => void
  /** The person is done. A class that a control can show leaves the field. */
  readonly finish: () => void
}

interface Typing {
  readonly text: string
  /** The class list from before the first key. */
  readonly before: ClassList
  /** The class list with this text. If it is another one now, start again. */
  readonly after: ClassList
}

/**
 * The classes of a part that no control shows, to edit as text.
 *
 * A class that a design cannot contain never gets into it, or the design could not
 * be opened again. It stays in the field, so that the person can correct it.
 */
export function useOtherClasses(ruleId: RuleId): OtherClasses {
  const rule = useRule(ruleId)
  const group = useEditGroup()
  const states = statesOf(ruleId)
  const [latest, setTyping] = useState<Typing | null>(null)
  const typing = latest?.after === rule.value ? latest : null
  const [refused, setRefused] = useState<ReadonlyArray<string>>([])

  const stored = readOtherClasses(rule.value, states)
  const [firstRefused] = refused

  return {
    text: typing?.text ?? [...splitClassList(stored), ...refused].join(" "),
    refusal: firstRefused === undefined ? null : findClassProblem(firstRefused),
    type: (text) => {
      const names = splitClassList(text)
      const allowed = names.filter((name) => findClassProblem(name) === null)
      const before = typing?.before ?? rule.value
      const after = writeOtherClasses(before, states, allowed.join(" "))
      setRefused(names.filter((name) => !allowed.includes(name)))
      setTyping({ text, before, after })
      rule.change(after, group)
    },
    finish: () => {
      setTyping(null)
      group.end()
    },
  }
}
