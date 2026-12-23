import { useState } from "react"
import type { RuleId } from "@/domain/catalog"
import { useEditGroup, useRule } from "@/editor/state/use-editable-value"
import type { ClassList } from "@/properties/class-list"
import { readOtherClasses, writeOtherClasses } from "@/properties/other-classes"
import { statesOf } from "@/properties/states"

interface OtherClasses {
  /** What the field shows: while someone types, exactly what they typed. */
  readonly text: string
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

/** The classes of a part that no control shows, to edit as text. */
export function useOtherClasses(ruleId: RuleId): OtherClasses {
  const rule = useRule(ruleId)
  const group = useEditGroup()
  const states = statesOf(ruleId)
  const [latest, setTyping] = useState<Typing | null>(null)
  const typing = latest?.after === rule.value ? latest : null

  return {
    text: typing?.text ?? readOtherClasses(rule.value, states),
    type: (text) => {
      const before = typing?.before ?? rule.value
      const after = writeOtherClasses(before, states, text)
      setTyping({ text, before, after })
      rule.change(after, group)
    },
    finish: () => {
      setTyping(null)
      group.end()
    },
  }
}
