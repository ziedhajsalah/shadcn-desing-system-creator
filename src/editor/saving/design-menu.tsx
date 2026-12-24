import { Link } from "@tanstack/react-router"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useDesign } from "@/editor/state/editor-context"
import { UpgradeDialog } from "@/editor/upgrade/upgrade-dialog"
import { useCanUpgrade } from "@/editor/upgrade/use-can-upgrade"
import { useArrivalFocus } from "@/lib/use-arrival-focus"
import { SavedDesignRow, savedDesigns } from "@/saved-designs/saved-design-row"
import { useOpenFile } from "@/saved-designs/use-open-file"
import type { DesignRepository } from "@/storage/design-repository"
import { DeleteDialog } from "./delete-dialog"
import { DESIGN_MENU_ID } from "./design-menu-id"
import { RenameDialog } from "./rename-dialog"
import { useSaveState, useSaving } from "./saving-context"

type SavedList = Awaited<ReturnType<DesignRepository["list"]>>

/** The name of the design, with what can be done with it and the other ones. */
export function DesignMenu() {
  const { repository, autosave, designId } = useSaving()
  const name = useDesign((design) => design.name)
  const style = useDesign((design) => design.style)
  const isStored = useSaveState((state) => state.isStored)
  const [saved, setSaved] = useState<SavedList | null>(null)
  const [dialog, setDialog] = useState<"rename" | "upgrade" | "delete" | null>(
    null
  )
  const canUpgrade = useCanUpgrade()
  const trigger = useRef<HTMLButtonElement>(null)
  useArrivalFocus(trigger)
  const { chooseFile, picker } = useOpenFile(repository, trigger)

  async function listDesigns() {
    // First, so that the list has the latest name and time of this design too.
    await autosave.saveNow()
    setSaved(await repository.list())
  }

  const close = () => setDialog(null)

  return (
    <>
      <DropdownMenu
        onOpenChange={(isOpen) => {
          if (isOpen) void listDesigns()
        }}
      >
        <DropdownMenuTrigger
          id={DESIGN_MENU_ID}
          render={
            <Button
              ref={trigger}
              variant="ghost"
              size="sm"
              className="min-w-0 shrink px-2 text-sm"
            />
          }
        >
          <span className="sr-only">Design:</span>
          <span className="truncate" title={name}>
            {name}
          </span>
          <ChevronDownIcon className="text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-72">
          <DropdownMenuItem inset onClick={() => setDialog("rename")}>
            Rename…
          </DropdownMenuItem>
          {canUpgrade && (
            <DropdownMenuItem inset onClick={() => setDialog("upgrade")}>
              Upgrade…
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            inset
            render={<Link to="/editor" search={{ style }} />}
          >
            New design
          </DropdownMenuItem>
          <DropdownMenuItem inset onClick={chooseFile}>
            Open a file…
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel inset>Saved designs</DropdownMenuLabel>
            <SavedDesignItems saved={saved} currentId={designId} />
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            inset
            variant="destructive"
            disabled={!isStored}
            onClick={() => setDialog("delete")}
          >
            Delete this design…
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {/* The menu item that opened a dialog is gone when that closes. */}
      <RenameDialog
        isOpen={dialog === "rename"}
        onClose={close}
        finalFocus={trigger}
      />
      <UpgradeDialog
        isOpen={dialog === "upgrade"}
        onClose={close}
        finalFocus={trigger}
      />
      <DeleteDialog
        isOpen={dialog === "delete"}
        onClose={close}
        finalFocus={trigger}
        repository={repository}
        designId={designId}
        name={name}
      />
      {picker}
    </>
  )
}

function SavedDesignItems({
  saved,
  currentId,
}: {
  /** Null while the answer is on its way. */
  readonly saved: SavedList | null
  readonly currentId: string
}) {
  if (!saved) return null
  if (!saved.ok) return <Note>{saved.error.message}</Note>

  const designs = savedDesigns(saved.value)
  if (designs.length === 0) {
    return <Note>None yet. A design is saved when you first change it.</Note>
  }
  return (
    <div className="max-h-72 overflow-y-auto">
      {designs.map((design) => (
        <DropdownMenuItem
          key={design.id}
          aria-current={design.id === currentId ? "page" : undefined}
          render={<Link to="/editor" search={{ design: design.id }} />}
        >
          <CheckIcon
            aria-hidden
            className={design.id === currentId ? undefined : "invisible"}
          />
          <SavedDesignRow design={design} />
        </DropdownMenuItem>
      ))}
    </div>
  )
}

function Note({ children }: { readonly children: string }) {
  return (
    <p className="py-1 pr-2 pl-7 text-xs text-muted-foreground">{children}</p>
  )
}
