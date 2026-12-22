import { useId } from "react"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ActionButton } from "@/editor/controls/action-button"
import { SegmentedControl } from "@/editor/controls/segmented-control"
import { ExportDialog } from "@/editor/export/export-dialog"
import { UndoButtons } from "@/editor/history/undo-buttons"
import { DesignMenu } from "@/editor/saving/design-menu"
import { SaveStatus } from "@/editor/saving/save-status"
import { useView, useViewStore } from "@/editor/state/editor-context"
import type { ColorScheme } from "@/preview/protocol"
import { HomeLink } from "./home-link"

export function TopBar() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b px-3 py-2">
      <h1 className="sr-only">Editor</h1>
      {/* On a phone the name gets a row of its own. */}
      <div className="flex max-w-full min-w-0 flex-1 basis-full items-center gap-1.5 sm:basis-40">
        <HomeLink />
        <DesignMenu />
        <SaveStatus />
      </div>
      <div className="flex items-center gap-4">
        <UndoButtons />
        <ColorSchemeSwitch />
      </div>
      <div className="flex flex-1 justify-end gap-2 sm:basis-40">
        <ShareButton />
        <ExportDialog />
      </div>
    </header>
  )
}

const COLOR_SCHEMES = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
] as const satisfies ReadonlyArray<{ id: ColorScheme; label: string }>

function ColorSchemeSwitch() {
  const viewStore = useViewStore()
  return (
    <SegmentedControl
      label="Colours of the preview"
      options={COLOR_SCHEMES}
      value={useView(({ colorScheme }) => colorScheme)}
      onChange={(colorScheme) => viewStore.setState({ colorScheme })}
    />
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
