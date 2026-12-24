import type {
  ComponentChange,
  PartChange,
} from "@/domain/upgrade/design-changes"
import { ChangeItem } from "./change-item"

/** What changes in one component: its code, and the classes of each part. */
export function ComponentChangeItems({
  change,
}: {
  readonly change: ComponentChange
}) {
  const { kind, label, hasNewCode, parts } = change
  // Without its parts, which all come or go with it.
  if (kind !== "changed") {
    const isEdited = parts.some((part) => part.isEdited)
    return <ChangeItem name={label} note={noteOf({ kind, isEdited })} />
  }
  return (
    <>
      {hasNewCode && (
        <ChangeItem
          name={label}
          note="shadcn changed the code of this component. It can look or work a little differently."
        />
      )}
      {parts.map((part) => (
        <ChangeItem
          key={part.ruleId}
          name={`${label}, ${part.label}`}
          note={noteOf(part)}
          removed={part.removed.join(" ")}
          added={part.added.join(" ")}
        />
      ))}
    </>
  )
}

function noteOf({
  kind,
  isEdited,
}: Pick<PartChange, "kind" | "isEdited">): string | null {
  if (kind === "new") return "New in this version."
  if (kind === "gone") {
    const text = "The new version does not have this."
    return isEdited ? `${text} Your changes to it go too.` : text
  }
  return isEdited
    ? "You and shadcn both changed this. Your changes stay."
    : null
}
