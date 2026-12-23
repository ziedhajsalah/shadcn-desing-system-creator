import { TriangleAlertIcon } from "lucide-react"
import { getCatalog } from "@/catalog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { CopyField } from "@/editor/export/copy-field"
import { useDesign } from "@/editor/state/editor-context"
import { isThisComputer } from "./is-this-computer"
import { shareLink } from "./share-link"

/** The button that gives a link to the design, with its dialog. */
export function ShareDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        Share
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share</DialogTitle>
          <DialogDescription>
            Whoever opens the link sees this design, and can change a copy of
            it. Yours stays as it is.
          </DialogDescription>
        </DialogHeader>
        <LinkToDesign />
      </DialogContent>
    </Dialog>
  )
}

/** Only exists while the dialog is open, so edits do not pack a link. */
function LinkToDesign() {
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
            The app runs here, so on another computer the link opens nothing.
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
