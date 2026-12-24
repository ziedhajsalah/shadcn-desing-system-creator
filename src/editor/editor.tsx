import { TooltipProvider } from "@/components/ui/tooltip"
import type { PreviewCompiler } from "@/preview/preview-compiler"
import type { DeclinedUpgrades } from "@/storage/declined-upgrades"
import { DesignNav } from "./layout/design-nav"
import { Inspector } from "./layout/inspector"
import { TopBar } from "./layout/top-bar"
import { CompiledDesignProvider } from "./preview/compiled-design"
import { PreviewPanel } from "./preview/preview-panel"
import { LeaveDialog } from "./saving/leave-dialog"
import { PageAddress } from "./saving/page-address"
import { SaveNotice } from "./saving/save-notice"
import { SavingProvider } from "./saving/saving-context"
import type { Saving } from "./saving/saving-context"
import { SharedDesignBanner } from "./sharing/shared-design-banner"
import type { DesignStore } from "./state/design-store"
import { EditorProvider } from "./state/editor-context"
import { themeSections } from "./theme/theme-sections"
import { UpgradeNotice } from "./upgrade/upgrade-notice"

interface EditorProps {
  readonly designStore: DesignStore
  readonly saving: Saving
  readonly compiler: PreviewCompiler
  /** What the link calls a design that comes from one. Null for any other. */
  readonly nameInLink: string | null
  readonly declinedUpgrades: DeclinedUpgrades
}

/**
 * The editor screen. The controls come before the preview in the page, so that
 * the keyboard gets from an item to its controls without going through the
 * preview. In a wide window the preview is between them.
 *
 * The banner of a shared design goes at the first edit, and the offer of newer
 * files when someone closes it. In a wide window they are above the preview only,
 * so that the controls stay under the pointer then.
 */
export function Editor({
  designStore,
  saving,
  compiler,
  nameInLink,
  declinedUpgrades,
}: EditorProps) {
  return (
    <EditorProvider
      designStore={designStore}
      initialSelection={{ kind: "theme", sectionId: themeSections[0].id }}
    >
      <SavingProvider value={saving}>
        <CompiledDesignProvider compiler={compiler}>
          <TooltipProvider delay={400}>
            <div className="flex min-h-dvh flex-col text-sm lg:h-dvh">
              <TopBar />
              <SaveNotice />
              <div className="grid flex-1 grid-cols-1 grid-rows-[auto_auto_auto_1fr] sm:grid-cols-[14rem_minmax(0,1fr)] sm:grid-rows-[auto_auto_1fr] lg:min-h-0 lg:grid-cols-[14rem_minmax(0,1fr)_20rem] lg:grid-rows-[auto_minmax(0,1fr)]">
                {/* Always there: it has a place in the grid. */}
                <div className="col-span-full lg:col-span-1 lg:col-start-2">
                  <SharedDesignBanner nameInLink={nameInLink} />
                  <UpgradeNotice declinedUpgrades={declinedUpgrades} />
                </div>
                <DesignNav className="border-b bg-sidebar sm:border-r lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:overflow-y-auto lg:border-b-0" />
                <Inspector className="border-b lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:overflow-y-auto lg:border-b-0 lg:border-l" />
                <PreviewPanel className="col-span-full min-h-128 lg:col-span-1 lg:col-start-2 lg:row-start-2 lg:min-h-0" />
              </div>
            </div>
          </TooltipProvider>
        </CompiledDesignProvider>
        <LeaveDialog />
        <PageAddress />
      </SavingProvider>
    </EditorProvider>
  )
}
