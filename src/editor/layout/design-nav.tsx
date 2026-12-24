import { RotateCcwIcon } from "lucide-react"
import { useId } from "react"
import type { ReactNode } from "react"
import type { CatalogComponent } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { hasRuleEdits, hasTokenEdits } from "@/domain/edit-design"
import { startingStyle } from "@/domain/starting-style"
import { ActionButton } from "@/editor/controls/action-button"
import { ChangedDot } from "@/editor/controls/changed-dot"
import { selectedState } from "@/editor/rules/selected-part"
import {
  useCatalog,
  useDesign,
  useDesignStore,
  useView,
  useViewStore,
} from "@/editor/state/editor-context"
import type { EditorView, Selection } from "@/editor/state/view-store"
import type { ThemeSection } from "@/editor/theme/theme-section"
import { themeSections } from "@/editor/theme/theme-sections"
import { cn } from "@/lib/utils"
import { SkipButton } from "./skip-button"

/** What can be edited. */
export function DesignNav({ className }: { readonly className?: string }) {
  const catalog = useCatalog()
  return (
    <nav
      aria-label="Design"
      className={cn("flex flex-col gap-5 p-3", className)}
    >
      <NavGroup label="Theme">
        {themeSections.map((section) => (
          <ThemeItem key={section.id} section={section} />
        ))}
      </NavGroup>
      <NavGroup label="Components">
        {catalog.components.map((component) => (
          <ComponentItem key={component.id} component={component} />
        ))}
      </NavGroup>
      <div className="mt-auto grid justify-items-start gap-1">
        <StartedFrom />
        <ResetAllButton />
      </div>
    </nav>
  )
}

function ThemeItem({
  section: { id, label, tokenIds },
}: {
  readonly section: ThemeSection
}) {
  return (
    <NavItem
      label={label}
      select={() => ({ kind: "theme", sectionId: id })}
      isCurrent={useView(
        ({ selection }) =>
          selection.kind === "theme" && selection.sectionId === id
      )}
      isChanged={useDesign((design) => hasTokenEdits(design, tokenIds))}
    />
  )
}

function ComponentItem({
  component: { id, label, parts },
}: {
  readonly component: CatalogComponent
}) {
  const ruleIds = parts.map(({ ruleId }) => ruleId)
  return (
    <NavItem
      label={label}
      select={({ selection }) => ({
        kind: "component",
        componentId: id,
        // As when choosing another part: hover stays hover.
        stateId: parts[0] && selectedState(selection, parts[0].ruleId).id,
      })}
      isCurrent={useView(
        ({ selection }) =>
          selection.kind === "component" && selection.componentId === id
      )}
      isChanged={useDesign((design) => hasRuleEdits(design, ruleIds))}
    />
  )
}

function NavGroup({
  label,
  children,
}: {
  readonly label: string
  readonly children: ReactNode
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="grid gap-1">
      <h2 id={id} className="px-2 text-xs font-medium text-muted-foreground">
        {label}
      </h2>
      <ul className="grid gap-px">{children}</ul>
    </section>
  )
}

interface NavItemProps {
  readonly label: string
  /** What a click selects, from what the editor shows now. */
  readonly select: (view: EditorView) => Selection
  readonly isCurrent: boolean
  readonly isChanged: boolean
}

function NavItem({ label, select, isCurrent, isChanged }: NavItemProps) {
  const viewStore = useViewStore()
  return (
    <li className="relative">
      <button
        type="button"
        aria-current={isCurrent}
        className="relative flex h-7 w-full items-center justify-between gap-2 rounded-md px-2 text-left text-sm transition-colors outline-none before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=true]:bg-accent aria-[current=true]:font-medium aria-[current=true]:before:bg-foreground"
        onClick={() =>
          viewStore.setState((view) => ({ selection: select(view) }))
        }
      >
        {label}
        {isChanged && <ChangedDot />}
      </button>
      {/* The rest of the list is between this item and its controls. */}
      {isCurrent && (
        <SkipButton className="inset-0 focus:px-2 focus:text-left">
          Go to the controls
        </SkipButton>
      )}
    </li>
  )
}

/** The dots mark what differs from this style, and "Reset all" goes back to it. */
function StartedFrom() {
  const style = useDesign(
    (design, catalog) => startingStyle(design, catalog).label
  )
  return <p className="px-2 text-xs text-muted-foreground">Based on {style}</p>
}

function ResetAllButton() {
  const store = useDesignStore()
  const isChanged = useDesign(({ tokens, rules }) =>
    [tokens.shared, tokens.light, tokens.dark, rules].some(
      (edits) => Object.keys(edits).length > 0
    )
  )
  return (
    <ActionButton
      variant="ghost"
      size="sm"
      className="px-2 text-muted-foreground"
      disabled={!isChanged}
      onClick={() =>
        store.edit((design) =>
          createDesign(store.catalogOf(design), design.style, design.name)
        )
      }
    >
      <RotateCcwIcon data-icon="inline-start" />
      Reset all changes
    </ActionButton>
  )
}
