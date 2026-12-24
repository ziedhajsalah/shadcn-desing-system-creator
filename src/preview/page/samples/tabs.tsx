import type { ComponentProps } from "react"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/catalog/components/tabs"
import { SampleSection } from "./layout/sample-section"
import { SampleTable } from "./layout/sample-table"
import { showState } from "./layout/shown-state"
import type { ShownState } from "./layout/shown-state"
import { stayAsItIs } from "./layout/stay-as-it-is"
import { useOptions } from "./layout/use-options"
import { WithIcon } from "./layout/with-icon"

type Variant = NonNullable<ComponentProps<typeof TabsList>["variant"]>
type Direction = NonNullable<ComponentProps<typeof Tabs>["orientation"]>

const VARIANTS = ["default", "line"] as const satisfies ReadonlyArray<Variant>

/** The tabs of each bar. Each one has the name of the state that it shows. */
const TABS = [
  { state: "default", label: "Default" },
  { state: "hover", label: "Hover" },
  { state: "focus", label: "Focus" },
  { state: "disabled", label: "Disabled" },
  { state: "selected", label: "Selected" },
] as const satisfies ReadonlyArray<{ state: ShownState; label: string }>

/** Two more, because a tab has less space at the side of an icon. */
const TABS_WITH_ICON = [
  { place: "inline-start", label: "Icon first" },
  { place: "inline-end", label: "Icon last" },
] as const

const CONTENT_STATES = [
  "default",
  "focus",
] as const satisfies ReadonlyArray<ShownState>

/** Tabs in both variants and directions, and the content in its own states. */
export function TabsSample() {
  const variants = useOptions("cn-tabs-list-variant-", VARIANTS)
  return (
    <SampleSection title="Tabs">
      <SampleTable
        label="Horizontal tabs"
        rowKind="Variant"
        rows={variants}
        columnKind="Direction"
        columns={["horizontal"]}
        nameOf={nameOf}
        renderSample={(variant, direction) => (
          <TabsInEveryState variant={variant} direction={direction} />
        )}
      />
      <SampleTable
        label="Vertical tabs"
        rowKind="Direction"
        rows={["vertical"]}
        columnKind="Variant"
        columns={variants}
        nameOf={(direction, variant) => nameOf(variant, direction)}
        renderSample={(direction, variant) => (
          <TabsInEveryState variant={variant} direction={direction} />
        )}
      />
      <SampleTable
        label="Tabs content and states"
        rowKind="Part"
        rows={["content"]}
        columnKind="State"
        columns={CONTENT_STATES}
        nameOf={(part, state) => `tabs/${part}/${state}`}
        renderSample={(_, state) => (
          <Tabs value="selected" onValueChange={stayAsItIs}>
            <TabsList>
              <TabsTrigger value="selected" {...showState("selected")}>
                Selected
              </TabsTrigger>
              <TabsTrigger value="default" {...showState("default")}>
                Default
              </TabsTrigger>
            </TabsList>
            <TabsContent value="selected" {...showState(state)}>
              Content
            </TabsContent>
          </Tabs>
        )}
      />
    </SampleSection>
  )
}

function nameOf(variant: Variant, direction: Direction): string {
  return `tabs/${variant}/${direction}`
}

interface TabsInEveryStateProps {
  readonly variant: Variant
  readonly direction: Direction
}

/**
 * One bar with a tab in each state, and two with an icon. A click selects no other
 * tab, or the names of the tabs would no longer say what they show.
 */
function TabsInEveryState({ variant, direction }: TabsInEveryStateProps) {
  return (
    <Tabs value="selected" onValueChange={stayAsItIs} orientation={direction}>
      <TabsList variant={variant}>
        {TABS.map(({ state, label }) => (
          <TabsTrigger key={state} value={state} {...showState(state)}>
            {label}
          </TabsTrigger>
        ))}
        {TABS_WITH_ICON.map(({ place, label }) => (
          <TabsTrigger key={place} value={place} {...showState("default")}>
            <WithIcon place={place}>{label}</WithIcon>
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="selected">Content</TabsContent>
    </Tabs>
  )
}
