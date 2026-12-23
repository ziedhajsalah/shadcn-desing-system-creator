import { RotateCcwIcon } from "lucide-react"
import { useId } from "react"
import type { ReactNode } from "react"
import {
  hasRuleEdits,
  hasTokenEdits,
  resetRules,
  resetTokens,
} from "@/domain/edit-design"
import { ActionButton } from "@/editor/controls/action-button"
import { ComponentPanel } from "@/editor/rules/component-panel"
import type { FoundPart } from "@/editor/rules/find-part"
import { findSelectedPart } from "@/editor/rules/selected-part"
import {
  useDesign,
  useDesignStore,
  useView,
} from "@/editor/state/editor-context"
import type { ThemeSection } from "@/editor/theme/theme-section"
import { themeSections } from "@/editor/theme/theme-sections"
import { cn } from "@/lib/utils"
import { INSPECTOR_ID } from "./use-go-to-part"

/** The controls for what is selected in `DesignNav`. */
export function Inspector({ className }: { readonly className?: string }) {
  const { catalog } = useDesignStore()
  const selection = useView((view) => view.selection)
  const selectedPart = findSelectedPart(catalog, selection)
  const section = themeSections.find(
    ({ id }) => selection.kind === "theme" && selection.sectionId === id
  )

  return (
    <div
      id={INSPECTOR_ID}
      // For code that selects something and moves the focus here.
      tabIndex={-1}
      // Relative, so that text for screen readers scrolls with it. Outside, it would
      // make the whole page longer than the window.
      className={cn("relative", className)}
    >
      {section && <SelectedSection section={section} />}
      {selectedPart && <SelectedComponent {...selectedPart} />}
    </div>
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
      isChanged={useDesign((design) => hasTokenEdits(design, tokenIds))}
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
      isChanged={useDesign((design) => hasRuleEdits(design, ruleIds))}
      onReset={() => store.edit(resetRules(ruleIds))}
    >
      <ComponentPanel component={component} part={part} />
    </InspectorPanel>
  )
}

interface InspectorPanelProps {
  readonly title: string
  readonly resetLabel?: string
  readonly isChanged: boolean
  readonly onReset: () => void
  readonly children: ReactNode
}

function InspectorPanel({
  title,
  resetLabel = "Reset",
  isChanged,
  onReset,
  children,
}: InspectorPanelProps) {
  const id = useId()
  return (
    <section aria-labelledby={id}>
      <div className="sticky top-0 z-10 flex h-11 items-center justify-between gap-2 border-b bg-background pr-3 pl-4">
        <h2 id={id} className="truncate font-medium">
          {title}
        </h2>
        <ActionButton
          variant="outline"
          size="sm"
          disabled={!isChanged}
          aria-describedby={id}
          onClick={onReset}
        >
          <RotateCcwIcon data-icon="inline-start" />
          {resetLabel}
        </ActionButton>
      </div>
      <div className="grid gap-6 p-4">{children}</div>
    </section>
  )
}
