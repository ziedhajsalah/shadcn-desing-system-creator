import { CircleArrowUpIcon } from "lucide-react"
import { useRef, useState } from "react"
import { currentCatalog } from "@/catalog"
import { Button } from "@/components/ui/button"
import { useKeepFocus } from "@/editor/controls/use-keep-focus"
import { DESIGN_MENU_ID } from "@/editor/saving/design-menu-id"
import { useSaving } from "@/editor/saving/saving-context"
import type { DeclinedUpgrades } from "@/storage/declined-upgrades"
import { UpgradeDialog } from "./upgrade-dialog"
import { useCanUpgrade } from "./use-can-upgrade"

interface UpgradeNoticeProps {
  readonly declinedUpgrades: DeclinedUpgrades
}

/**
 * Says that there are newer shadcn files than those of the design, until someone
 * upgrades or closes it. Nothing is wrong with the design, so this stays calm.
 */
export function UpgradeNotice({ declinedUpgrades }: UpgradeNoticeProps) {
  const { designId } = useSaving()
  const [isDeclined, setIsDeclined] = useState(() =>
    declinedUpgrades.has(designId, currentCatalog.version)
  )
  const [isOpen, setIsOpen] = useState(false)
  const showButton = useRef<HTMLButtonElement>(null)
  const keepFocus = useKeepFocus(DESIGN_MENU_ID)
  const isOffered = useCanUpgrade() && !isDeclined

  function decline() {
    declinedUpgrades.add(designId, currentCatalog.version)
    setIsDeclined(true)
  }

  return (
    <>
      {isOffered && (
        <section
          ref={keepFocus}
          aria-label="Newer version"
          className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b bg-muted/50 px-4 py-2"
        >
          <p className="flex min-w-0 flex-1 basis-64 items-start gap-2.5">
            <CircleArrowUpIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
            shadcn has newer files than this design uses.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              ref={showButton}
              variant="outline"
              size="sm"
              onClick={() => setIsOpen(true)}
            >
              See what changes
            </Button>
            <Button variant="ghost" size="sm" onClick={decline}>
              No, thanks
            </Button>
          </div>
        </section>
      )}
      <UpgradeDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        // After the upgrade, the button is gone.
        finalFocus={() =>
          showButton.current ?? document.getElementById(DESIGN_MENU_ID)
        }
      />
    </>
  )
}
