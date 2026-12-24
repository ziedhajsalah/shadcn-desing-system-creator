import { useState } from "react"
import type { ComponentProps } from "react"
import { currentCatalog } from "@/catalog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { upgradeDesign } from "@/domain/upgrade/upgrade-design"
import { ErrorNote } from "@/editor/export/error-note"
import { useDesignStore } from "@/editor/state/editor-context"
import { ChangeList } from "./change-list"

interface UpgradeDialogProps extends Pick<
  ComponentProps<typeof DialogContent>,
  "finalFocus"
> {
  readonly isOpen: boolean
  readonly onClose: () => void
}

/** Says what the newest shadcn files change in this design, and then does it. */
export function UpgradeDialog({
  isOpen,
  onClose,
  finalFocus,
}: UpgradeDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        finalFocus={finalFocus}
        className="top-4 max-h-[calc(100dvh-2rem)] translate-y-0 grid-rows-[auto_minmax(0,1fr)_auto] sm:top-[8dvh] sm:max-h-[84dvh] sm:max-w-xl"
      >
        <DialogHeader>
          <DialogTitle>Upgrade to the newest shadcn files</DialogTitle>
          <DialogDescription>
            This design was made with an earlier version. Nothing changes until
            you upgrade, and undo brings the earlier version back.
          </DialogDescription>
        </DialogHeader>
        <UpgradeSteps onDone={onClose} />
      </DialogContent>
    </Dialog>
  )
}

function UpgradeSteps({ onDone }: { readonly onDone: () => void }) {
  const store = useDesignStore()
  // Only once: after the upgrade, this is still there while the dialog closes. The
  // design cannot change behind an open dialog.
  const [{ from, upgrade }] = useState(() => {
    const { design } = store.getState()
    const catalog = store.catalogOf(design)
    return {
      from: catalog,
      upgrade: upgradeDesign(design, catalog, currentCatalog),
    }
  })
  if (!upgrade.ok) return <ErrorNote>{upgrade.error.message}</ErrorNote>

  const { design } = upgrade.value
  return (
    <>
      {/* To the edges of the dialog, so that nothing cuts off its focus ring. */}
      <div
        role="group"
        aria-label="What changes"
        // Without anything to press in it, this is how the keyboard scrolls it.
        tabIndex={0}
        className="-mx-4 grid content-start gap-5 overflow-y-auto px-4 py-1 outline-none ring-inset focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ChangeList upgrade={upgrade.value} from={from} to={currentCatalog} />
      </div>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <Button
          onClick={() => {
            store.edit(() => design)
            onDone()
          }}
        >
          Upgrade
        </Button>
      </DialogFooter>
    </>
  )
}
