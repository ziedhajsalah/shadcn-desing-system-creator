import { useMemo } from "react"
import type { RuleId } from "@/domain/catalog"
import { setRule } from "@/domain/edit-design"
import type { EditGroup } from "@/editor/state/design-store"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { changeProperty } from "@/properties/change-property"
import type { ClassList } from "@/properties/class-list"
import type {
  CustomValue,
  PropertyAdapter,
} from "@/properties/property-adapter"
import type { PartState } from "@/properties/states"
import { classesOf, startingClassesOf } from "./class-lists"
import type { ElementRules } from "./element-rules"
import { readProperty } from "./property-reading"
import type { PropertyReading } from "./property-reading"

/** What the panel edits: one state of one part. */
export interface RulePlace {
  readonly ruleId: RuleId
  readonly state: PartState
  readonly element: ElementRules
}

export interface EditableProperty<TValue> extends PropertyReading<TValue> {
  /** Null removes it. One step for undo, unless it is part of a group. */
  readonly change: (value: TValue | null, group?: EditGroup) => void
  /** Goes back to what the starting style has, which can be nothing. */
  readonly reset: () => void
}

/** One property of a part. Renders again only when what it says changes. */
export function useProperty<TValue>(
  property: PropertyAdapter<TValue>,
  { ruleId, state, element }: RulePlace
): EditableProperty<TValue> {
  const store = useDesignStore()

  // As text, because a new object each time would look like a change.
  const text = useDesign((design, catalog) =>
    JSON.stringify(
      readProperty(
        property,
        {
          own: classesOf(design, catalog, ruleId),
          base: element.baseId && classesOf(design, catalog, element.baseId),
          varying: element.varyingIds.map((id) =>
            classesOf(design, catalog, id)
          ),
        },
        startingClassesOf(design, catalog, ruleId),
        state
      )
    )
  )
  const reading = useMemo(
    () => JSON.parse(text) as PropertyReading<TValue>,
    [text]
  )

  function edit(
    next: (start: ClassList) => TValue | CustomValue | null,
    group?: EditGroup
  ) {
    // Reads the list only now. This row does not know what the others changed.
    store.edit((design) => {
      const catalog = store.catalogOf(design)
      const start = startingClassesOf(design, catalog, ruleId)
      const classes = changeProperty(
        property,
        classesOf(design, catalog, ruleId),
        start,
        state,
        next(start)
      )
      return setRule(ruleId, classes)(design)
    }, group)
  }

  return {
    ...reading,
    change: (value, group) => edit(() => value, group),
    reset: () => edit((start) => property.read(start, state)),
  }
}
