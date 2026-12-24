import { ColorSchemeSwitch } from "@/editor/controls/color-scheme-switch"
import { ExportDialog } from "@/editor/export/export-dialog"
import { UndoButtons } from "@/editor/history/undo-buttons"
import { DesignMenu } from "@/editor/saving/design-menu"
import { SaveStatus } from "@/editor/saving/save-status"
import { ShareDialog } from "@/editor/sharing/share-dialog"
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
        <ColorSchemeSwitch label="Colours of the preview" />
      </div>
      <div className="flex flex-1 justify-end gap-2 sm:basis-40">
        <ShareDialog />
        <ExportDialog />
      </div>
    </header>
  )
}
