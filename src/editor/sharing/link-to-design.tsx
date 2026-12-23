import { TriangleAlertIcon } from "lucide-react"
import { getCatalog } from "@/catalog"
import { CopyField } from "@/editor/export/copy-field"
import { useDesign } from "@/editor/state/editor-context"
import { isThisComputer } from "@/lib/is-this-computer"
import { shareLink } from "./share-link"

/**
 * The link to copy, or why there is none. Only show it while the dialog is open:
 * it packs the design again after each edit.
 */
export function LinkToDesign() {
  const design = useDesign((current) => current)
  const { origin, hostname } = window.location
  const link = shareLink(origin, design, getCatalog)

  if (!link.ok) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-destructive/40 p-3 wrap-break-word"
      >
        This design cannot be shared with a link. {link.error}
      </p>
    )
  }
  return (
    <>
      {isThisComputer(hostname) && (
        <p className="flex items-start gap-2.5 rounded-lg border bg-muted/50 p-3">
          <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0">
            <strong className="font-medium">
              This link only works on this computer.
            </strong>{" "}
            The app runs here, so the link does not work on another one.
          </span>
        </p>
      )}
      <CopyField
        label="Link"
        description="It holds the design as it is now. After a change, share a new link."
        text={link.value}
        copyLabel="Copy link"
      />
    </>
  )
}
