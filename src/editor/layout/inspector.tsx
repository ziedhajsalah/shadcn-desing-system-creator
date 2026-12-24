import { RotateCcwIcon } from "lucide-react"
import type { ReactNode } from "react"
import {
  hasRuleEdits,
  hasTokenEdits,
  resetRules,
  resetTokens,
} from "@/domain/edit-design"
import type { DesignSystem } from "@/domain/design-schema"
import type { FoundPart } from "@/domain/find-part"
import { ActionButton } from "@/editor/controls/action-button"
import { ComponentPanel } from "@/editor/rules/component-panel"
import { findSelectedPart } from "@/editor/rules/selected-part"
import {
  useCatalog,
  useDesign,
  useDesignStore,
  useView,
} from "@/editor/state/editor-context"
import type { ThemeSection } from "@/editor/theme/theme-section"
import { themeSections } from "@/editor/theme/theme-sections"
import { cn } from "@/lib/utils"
import { INSPECTOR_ID } from "./controls-focus"

const TITLE_ID = `${INSPECTOR_ID}-title`

/** The controls for what is selected in `DesignNav`. */
export function Inspector({ className }: { readonly className?: string }) {
  const catalog = useCatalog()
  const selection = useView((view) => view.selection)
  const selectedPart = findSelectedPart(catalog, selection)
  const section = themeSections.find(
    ({ id }) => selection.kind === "theme" && selection.sectionId === id
  )

  return (
    <section
      id={INSPECTOR_ID}
      aria-labelledby={TITLE_ID}
      // For `focusControls`.
      tabIndex={-1}
      className={cn(
        // Relative, so that text for screen readers scrolls with it. Outside, it
        // would make the whole page longer than the window.
        "group/inspector relative outline-none",
        // Keeps what gets the focus clear of the title, which stays in view. A
        // panel with more bars like that sets its own heights.
        "[--bars-above:--spacing(14)] [--bars-below:--spacing(4)]",
        "**:[button,input,textarea]:scroll-mt-(--bars-above) **:[button,input,textarea]:scroll-mb-(--bars-below)",
        className
      )}
    >
      {section && <SelectedSection section={section} />}
      {selectedPart && <SelectedComponent {...selectedPart} />}
    </section>
  )
}

function SelectedSection({
  section: { label, tokenIds, resetLabel, Panel },
}: {
  readonly section: ThemeSection
}) {
  const store = useDesignStore()
  return (
    <InspectorPanel
      title={label}
      resetLabel={resetLabel}
      hasEdits={(design) => hasTokenEdits(design, tokenIds)}
      onReset={() => store.edit(resetTokens(tokenIds))}
    >
      <Panel />
    </InspectorPanel>
  )
}

function SelectedComponent({ component, part }: FoundPart) {
  const store = useDesignStore()
  const ruleIds = component.parts.map(({ ruleId }) => ruleId)
  return (
    <InspectorPanel
      title={component.label}
      resetLabel="Reset all parts"
      hasEdits={(design) => hasRuleEdits(design, ruleIds)}
      onReset={() => store.edit(resetRules(ruleIds))}
    >
      <ComponentPanel component={component} part={part} />
    </InspectorPanel>
  )
}

interface InspectorPanelProps extends ResetButtonProps {
  readonly title: string
  readonly children: ReactNode
}

function InspectorPanel({ title, children, ...reset }: InspectorPanelProps) {
  return (
    <>
      <div className="sticky top-0 z-10 flex h-11 items-center justify-between gap-2 border-b bg-background pr-3 pl-4 group-focus-visible/inspector:inset-ring-3 group-focus-visible/inspector:inset-ring-ring/50">
        <h2 id={TITLE_ID} className="truncate font-medium">
          {title}
        </h2>
        <ResetButton {...reset} />
      </div>
      <div className="grid gap-6 p-4">{children}</div>
    </>
  )
}

interface ResetButtonProps {
  readonly resetLabel?: string
  readonly hasEdits: (design: DesignSystem) => boolean
  readonly onReset: () => void
}

/** On its own, so that the first edit does not render the whole panel again. */
function ResetButton({
  resetLabel = "Reset",
  hasEdits,
  onReset,
}: ResetButtonProps) {
  const isChanged = useDesign(hasEdits)
  return (
    <ActionButton
      variant="outline"
      size="sm"
      disabled={!isChanged}
      aria-describedby={TITLE_ID}
      onClick={onReset}
    >
      <RotateCcwIcon data-icon="inline-start" />
      {resetLabel}
    </ActionButton>
  )
}
