import { TriangleAlertIcon } from "lucide-react"
import type { DesignList } from "@/storage/design-repository"
import { formatChangedAt } from "./format-changed-at"

/** A saved design in a list, whether it can be opened or not. */
export interface SavedDesign {
  readonly id: string
  readonly name: string
  /** Null if the design cannot be opened. */
  readonly changedAt: Date | null
}

export function savedDesigns({
  designs,
  unreadable,
}: DesignList): ReadonlyArray<SavedDesign> {
  return [
    ...designs,
    ...unreadable.map(({ id, name }) => ({
      id,
      name: name ?? "Damaged design",
      changedAt: null,
    })),
  ]
}

/** What a link to a saved design shows. */
export function SavedDesignRow({
  design: { name, changedAt },
}: {
  readonly design: SavedDesign
}) {
  return (
    <>
      <span className="min-w-0 flex-1 truncate" title={name}>
        {name}
      </span>
      <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
        {changedAt ? (
          formatChangedAt(changedAt, new Date())
        ) : (
          <>
            <TriangleAlertIcon aria-hidden className="size-3.5" />
            Cannot be opened
          </>
        )}
      </span>
    </>
  )
}
