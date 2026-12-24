import { useEffect, useState } from "react"
import type {
  CatalogStyle,
  ColorTokenId,
  RuleId,
  SharedTokenId,
} from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { setColorToken, setRule, setSharedToken } from "@/domain/edit-design"
import type { DesignChange } from "@/domain/edit-design"
import { startingStyle } from "@/domain/starting-style"
import type { ColorScheme } from "@/preview/protocol"
import type { EditGroup } from "./design-store"
import { useDesign, useDesignStore } from "./editor-context"

/** One value of the design, for the control that edits it. */
export interface EditableValue {
  readonly value: string
  /** Its value in the starting style. */
  readonly startValue: string
  readonly isChanged: boolean
  /** One step for undo, unless it is part of a group. See `useEditGroup`. */
  readonly change: (value: string, group?: EditGroup) => void
  /** Goes back to the starting value. */
  readonly reset: () => void
}

/** A theme variable that is the same in light and dark, such as the radius. */
export function useSharedToken(id: SharedTokenId): EditableValue {
  return useEditableValue(
    ({ tokens }) => tokens.shared[id],
    ({ tokens }) => tokens.shared[id],
    (value) => setSharedToken(id, value)
  )
}

/** A theme colour, in light or in dark. */
export function useColorToken(
  scheme: ColorScheme,
  id: ColorTokenId
): EditableValue {
  return useEditableValue(
    ({ tokens }) => tokens[scheme][id],
    ({ tokens }) => tokens[scheme][id],
    (value) => setColorToken(scheme, id, value)
  )
}

/** The class list of one part of a component. */
export function useRule(id: RuleId): EditableValue {
  return useEditableValue(
    ({ rules }) => rules[id],
    ({ rules }) => rules[id] ?? "",
    (classes) => setRule(id, classes)
  )
}

/**
 * Makes one undo step of many changes, such as those of a drag. Pass the group
 * to each `change`, and call `end` when the person is done:
 *
 *     const drag = useEditGroup()
 *     <Slider
 *       onValueChange={(value) => radius.change(value, drag)}
 *       onValueCommitted={drag.end}
 *     />
 *
 * It also ends when anything else is edited, and when the control goes away.
 */
export function useEditGroup(): EditGroup {
  const store = useDesignStore()
  const [group] = useState(store.createGroup)
  useEffect(() => group.end, [group])
  return group
}

function useEditableValue(
  findEdit: (design: DesignSystem) => string | undefined,
  findStart: (style: CatalogStyle) => string,
  set: (value: string) => DesignChange
): EditableValue {
  const store = useDesignStore()
  const startValue = useDesign((design, catalog) =>
    findStart(startingStyle(design, catalog))
  )
  const value = useDesign(findEdit) ?? startValue

  return {
    value,
    startValue,
    isChanged: value !== startValue,
    change: (next, group) => store.edit(set(next), group),
    reset: () => store.edit(set(startValue)),
  }
}
