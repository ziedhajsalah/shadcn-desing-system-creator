import { ScriptOnce } from "@tanstack/react-router"
import { TriangleAlertIcon } from "lucide-react"
import type { CSSProperties } from "react"
import { SavedDesignLinks } from "@/saved-designs/saved-design-links"
import { savedDesigns } from "@/saved-designs/saved-design-row"
import type { DesignRepository } from "@/storage/design-repository"
import { useSavedList } from "./use-saved-list"
import type { SavedList } from "./use-saved-list"

interface YourDesignsProps {
  readonly repository: DesignRepository
  /** The answer from before the page showed, or null if there is none. */
  readonly firstAnswer: SavedList | null
  /** See `storage/browser/count-designs-script`. */
  readonly countDesignsScript: string
}

/**
 * The saved designs, or a note that this browser cannot save any. Someone who
 * has none sees nothing.
 *
 * The HTML from the server shows before React can ask for the designs. So that
 * nothing moves then, a script in the HTML sets the attributes below at once.
 * React sets them to the same values later.
 */
export function YourDesigns({
  repository,
  firstAnswer,
  countDesignsScript,
}: YourDesignsProps) {
  const saved = useSavedList(repository, firstAnswer)
  const designs = saved?.ok ? savedDesigns(saved.value) : []
  const count = saved && !saved.ok ? null : designs.length
  const style: CSSProperties & { readonly "--design-count": number } = {
    "--design-count": designs.length,
  }

  return (
    <section
      aria-labelledby="your-designs"
      data-saved={saved ? describe(count) : undefined}
      style={saved ? style : undefined}
      suppressHydrationWarning
      className="hidden grid-cols-1 gap-3 data-[saved=blocked]:grid data-[saved=some]:grid"
    >
      <ScriptOnce>{leaveRoomScript(countDesignsScript)}</ScriptOnce>
      <h2 id="your-designs" className="text-base font-medium">
        Your designs
      </h2>
      <div className="max-w-2xl in-data-[saved=blocked]:hidden">
        <SavedDesignLinks designs={designs} />
      </div>
      <p className="hidden max-w-2xl items-start gap-2.5 rounded-lg border p-3 in-data-[saved=blocked]:flex">
        <TriangleAlertIcon
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
        />
        This browser does not let the app save designs. That can happen in a
        private window, or when cookies are blocked. You can still make a
        design, but it is lost when you close the tab.
      </p>
    </section>
  )
}

function describe(count: number | null): "some" | "none" | "blocked" {
  if (count === null) return "blocked"
  return count > 0 ? "some" : "none"
}

/** Does the same as `describe` and `style` above. */
function leaveRoomScript(countDesignsScript: string): string {
  return `{
    const count = ${countDesignsScript}
    const section = document.currentScript.parentElement
    section.dataset.saved =
      count === null ? "blocked" : count > 0 ? "some" : "none"
    section.style.setProperty("--design-count", count)
  }`
}
