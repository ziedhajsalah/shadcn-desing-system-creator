import { SegmentedControl } from "@/editor/controls/segmented-control"
import { useUndoKeys } from "@/editor/history/use-undo-keys"
import { useView, useViewStore } from "@/editor/state/editor-context"
import { cn } from "@/lib/utils"
import { PREVIEW_VIEWS } from "@/preview/views"
import { useCompiledCss, useResolvedDesign } from "./compiled-design"
import { PreviewFrame } from "./preview-frame"
import { ProblemNotice } from "./problem-notice"

/** The live preview, and what it shows. */
export function PreviewPanel({ className }: { readonly className?: string }) {
  const viewStore = useViewStore()
  const previewView = useView((view) => view.previewView)
  return (
    <main className={cn("flex min-w-0 flex-col", className)}>
      <div className="flex min-h-11 shrink-0 flex-wrap items-center border-b px-3 py-1.5">
        <SegmentedControl
          label="Preview"
          options={PREVIEW_VIEWS}
          value={previewView}
          onChange={(next) => viewStore.setState({ previewView: next })}
        />
      </div>
      <div className="relative min-h-0 flex-1">
        <LivePreview />
        <ProblemNotice />
      </div>
    </main>
  )
}

/** On its own, because it renders again on every edit. */
function LivePreview() {
  const viewStore = useViewStore()
  const { tokens } = useResolvedDesign()
  const componentCss = useCompiledCss()
  const colorScheme = useView((view) => view.colorScheme)
  const view = useView(({ previewView }) => previewView)
  const listenForUndoKeys = useUndoKeys()
  return (
    <PreviewFrame
      tokens={tokens}
      componentCss={componentCss}
      colorScheme={colorScheme}
      view={view}
      onLoad={listenForUndoKeys}
      onFailedFontsChange={(failedFonts) => viewStore.setState({ failedFonts })}
    />
  )
}
