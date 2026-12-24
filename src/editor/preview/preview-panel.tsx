import { useMemo, useRef } from "react"
import { SegmentedControl } from "@/editor/controls/segmented-control"
import { useUndoKeys } from "@/editor/history/use-undo-keys"
import { focusControls } from "@/editor/layout/controls-focus"
import { SkipButton } from "@/editor/layout/skip-button"
import { selectedState } from "@/editor/rules/selected-part"
import { useView, useViewStore } from "@/editor/state/editor-context"
import type { Selection } from "@/editor/state/view-store"
import { cn } from "@/lib/utils"
import type { PreviewSelection } from "@/preview/protocol"
import { PREVIEW_VIEWS } from "@/preview/views"
import { ClickHint } from "./click-hint"
import { useCompiledComponents, useResolvedDesign } from "./compiled-design"
import { keepInPlace } from "./keep-in-place"
import { PreviewFrame } from "./preview-frame"
import type { PreviewFrameProps } from "./preview-frame"
import { ProblemNotice } from "./problem-notice"
import { useClickToSelect } from "./use-click-to-select"

/** The live preview, and what it shows. */
export function PreviewPanel({ className }: { readonly className?: string }) {
  const viewStore = useViewStore()
  const previewView = useView((view) => view.previewView)
  const { selectClicked, clicked } = useClickToSelect()
  const panel = useRef<HTMLElement>(null)
  return (
    <main ref={panel} className={cn("flex min-w-0 flex-col", className)}>
      <h2 className="sr-only">Preview</h2>
      <div className="flex min-h-11 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b px-3 py-1.5">
        <SegmentedControl
          label="Preview"
          options={PREVIEW_VIEWS}
          value={previewView}
          onChange={(next) => viewStore.setState({ previewView: next })}
        />
        <ClickHint clicked={clicked} />
      </div>
      <div className="relative min-h-0 flex-1">
        {/* These are before the preview for the keyboard: there can be more than
            a hundred stops in it. */}
        <ProblemNotice />
        <SkipPreviewButton />
        <LivePreview
          onClick={(element) => {
            if (!panel.current) return
            keepInPlace(panel.current, () => selectClicked(element))
          }}
        />
      </div>
    </main>
  )
}

function SkipPreviewButton() {
  return (
    <SkipButton className="top-3 left-3 focus:border focus:px-3 focus:py-2 focus:text-left focus:shadow-lg">
      Skip the preview{" "}
      <span className="block text-xs font-normal text-muted-foreground">
        Inside it, Esc goes back to the controls.
      </span>
    </SkipButton>
  )
}

/** On its own, because it renders again on every edit. */
function LivePreview({ onClick }: Pick<PreviewFrameProps, "onClick">) {
  const viewStore = useViewStore()
  const { tokens } = useResolvedDesign()
  const components = useCompiledComponents()
  const colorScheme = useView((view) => view.colorScheme)
  const view = useView(({ previewView }) => previewView)
  const selected = useView((state) => state.selection)
  const selection = useMemo(() => toPreviewSelection(selected), [selected])
  const listenForUndoKeys = useUndoKeys()
  return (
    <PreviewFrame
      tokens={tokens}
      components={components}
      colorScheme={colorScheme}
      view={view}
      selection={selection}
      onClick={onClick}
      onLeave={focusControls}
      onLoad={listenForUndoKeys}
      onFailedFontsChange={(failedFonts) => viewStore.setState({ failedFonts })}
    />
  )
}

function toPreviewSelection(selection: Selection): PreviewSelection {
  const { componentId = null, ruleId = null } =
    selection.kind === "component" ? selection : {}
  return {
    componentId,
    ruleId,
    stateId: ruleId ? selectedState(selection, ruleId).id : "default",
  }
}
