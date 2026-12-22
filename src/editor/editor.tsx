import { TooltipProvider } from "@/components/ui/tooltip"
import type { PreviewCompiler } from "@/preview/preview-compiler"
import { DesignNav } from "./layout/design-nav"
import { Inspector } from "./layout/inspector"
import { TopBar } from "./layout/top-bar"
import { CompiledDesignProvider } from "./preview/compiled-design"
import { PreviewPanel } from "./preview/preview-panel"
import type { DesignStore } from "./state/design-store"
import { EditorProvider } from "./state/editor-context"
import { themeSections } from "./theme/theme-sections"

interface EditorProps {
  readonly designStore: DesignStore
  readonly compiler: PreviewCompiler
}

/**
 * The editor screen. The controls come before the preview in the page, so that
 * the keyboard gets from an item to its controls without going through the
 * preview. In a wide window the preview is between them.
 */
export function Editor({ designStore, compiler }: EditorProps) {
  return (
    <EditorProvider
      designStore={designStore}
      initialSelection={{ kind: "theme", sectionId: themeSections[0].id }}
    >
      <CompiledDesignProvider compiler={compiler}>
        <TooltipProvider delay={400}>
          <div className="grid min-h-dvh grid-cols-1 text-sm sm:grid-cols-[14rem_minmax(0,1fr)] sm:grid-rows-[auto_auto_1fr] lg:h-dvh lg:grid-cols-[14rem_minmax(0,1fr)_20rem] lg:grid-rows-[auto_minmax(0,1fr)]">
            <TopBar className="col-span-full" />
            <DesignNav className="border-b bg-sidebar sm:border-r lg:overflow-y-auto lg:border-b-0" />
            <Inspector className="border-b outline-none lg:col-start-3 lg:overflow-y-auto lg:border-b-0 lg:border-l" />
            <PreviewPanel className="col-span-full min-h-128 lg:col-span-1 lg:col-start-2 lg:row-start-2 lg:min-h-0" />
          </div>
        </TooltipProvider>
      </CompiledDesignProvider>
    </EditorProvider>
  )
}
