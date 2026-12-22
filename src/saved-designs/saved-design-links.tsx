import { Link } from "@tanstack/react-router"
import { SavedDesignRow } from "./saved-design-row"
import type { SavedDesign } from "./saved-design-row"

/**
 * A list of links that open the designs. A page can set `--design-count`, so that
 * the list already has its height before the designs are there.
 */
export function SavedDesignLinks({
  designs,
}: {
  readonly designs: ReadonlyArray<SavedDesign>
}) {
  return (
    // A row is 2.5rem high. The rest is the padding and the border.
    <ul className="min-h-[calc(var(--design-count,0)*2.5rem+10px)] rounded-lg border p-1">
      {designs.map((design) => (
        <li key={design.id}>
          <Link
            to="/editor"
            search={{ design: design.id }}
            className="flex h-10 items-center gap-3 rounded-md px-2.5 outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <SavedDesignRow design={design} />
          </Link>
        </li>
      ))}
    </ul>
  )
}
