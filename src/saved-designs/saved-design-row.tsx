import { TriangleAlertIcon } from "lucide-react"
import { getCatalog } from "@/catalog"
import { findStyle } from "@/domain/starting-style"
import type { DesignList, DesignSummary } from "@/storage/design-repository"
import { formatChangedAt } from "./format-changed-at"

/** A saved design in a list, whether it can be opened or not. */
export interface SavedDesign {
  readonly id: string
  readonly name: string
  /** The name of the style that it started from, or null as below. */
  readonly style: string | null
  /** Null if the design cannot be opened. */
  readonly changedAt: Date | null
}

export function savedDesigns({
  designs,
  unreadable,
}: DesignList): ReadonlyArray<SavedDesign> {
  return [
    ...designs.map((design) => ({ ...design, style: styleName(design) })),
    ...unreadable.map(({ id, name }) => ({
      id,
      name: name ?? "Damaged design",
      style: null,
      changedAt: null,
    })),
  ]
}

function styleName({ style, catalogVersion }: DesignSummary): string {
  const catalog = getCatalog(catalogVersion)
  return (catalog && findStyle(catalog, style)?.label) ?? style
}

/** What a link to a saved design shows. */
export function SavedDesignRow({
  design: { name, style, changedAt },
}: {
  readonly design: SavedDesign
}) {
  return (
    <>
      <span className="min-w-0 flex-1 truncate" title={name}>
        {name}
      </span>
      {style && (
        <span className="shrink-0 text-xs text-muted-foreground">{style}</span>
      )}
      <span className="flex min-w-18 shrink-0 items-center justify-end gap-1 text-xs text-muted-foreground">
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
