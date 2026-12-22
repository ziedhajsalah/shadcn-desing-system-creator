import { TooltipProvider } from "@/components/ui/tooltip"
import type { PreviewCompiler } from "@/preview/preview-compiler"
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
import type { DesignStore } from "./state/design-store"
import { EditorProvider } from "./state/editor-context"
import { themeSections } from "./theme/theme-sections"

interface EditorProps {
  readonly designStore: DesignStore
  readonly saving: Saving
  readonly compiler: PreviewCompiler
}

/**
 * The editor screen. The controls come before the preview in the page, so that
 * the keyboard gets from an item to its controls without going through the
 * preview. In a wide window the preview is between them.
 */
export function Editor({ designStore, saving, compiler }: EditorProps) {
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
              <div className="grid flex-1 grid-cols-1 sm:grid-cols-[14rem_minmax(0,1fr)] sm:grid-rows-[auto_1fr] lg:min-h-0 lg:grid-cols-[14rem_minmax(0,1fr)_20rem] lg:grid-rows-[minmax(0,1fr)]">
                <DesignNav className="border-b bg-sidebar sm:border-r lg:overflow-y-auto lg:border-b-0" />
                <Inspector className="border-b outline-none lg:col-start-3 lg:overflow-y-auto lg:border-b-0 lg:border-l" />
                <PreviewPanel className="col-span-full min-h-128 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:min-h-0" />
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
