import { useId } from "react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ActionButton } from "@/editor/controls/action-button"
import { ColorSchemeSwitch } from "@/editor/controls/color-scheme-switch"
import { ExportDialog } from "@/editor/export/export-dialog"
import { UndoButtons } from "@/editor/history/undo-buttons"
import { useDesign } from "@/editor/state/editor-context"
import { cn } from "@/lib/utils"

export function TopBar({ className }: { readonly className?: string }) {
  const name = useDesign((design) => design.name)
  return (
    <header
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b px-3 py-2",
        className
      )}
    >
      <h1 className="sr-only">Editor</h1>
      <p
        className="max-w-full min-w-0 flex-1 basis-40 truncate px-2 text-sm font-medium"
        title={name}
      >
        {name}
      </p>
      <div className="flex items-center gap-4">
        <UndoButtons />
        <ColorSchemeSwitch label="Colours of the preview" />
      </div>
      <div className="flex flex-1 basis-40 justify-end gap-2">
        <ShareButton />
        <ExportDialog />
      </div>
    </header>
  )
}

const NO_SHARING = "Share links are not available yet."

/** Shown before it works (M3-01), so that people know it is coming. */
function ShareButton() {
  const id = useId()
  return (
    <>
      <Tooltip>
        <TooltipTrigger
          // A click must not hide the only answer it gives.
          closeOnClick={false}
          render={
            <ActionButton
              variant="outline"
              size="sm"
              disabled
              aria-describedby={id}
            />
          }
        >
          Share
        </TooltipTrigger>
        <TooltipContent>{NO_SHARING}</TooltipContent>
      </Tooltip>
      {/* Screen readers do not get the tooltip. */}
      <span id={id} hidden>
        {NO_SHARING}
      </span>
    </>
  )
}
