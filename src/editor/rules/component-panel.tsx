import { useId } from "react"
import { Label } from "@/components/ui/label"
import { useView, useViewStore } from "@/editor/state/editor-context"
import { ClassListField } from "./class-list-field"
import type { FoundPart } from "./find-part"
import { PartSelect } from "./part-select"

/** M2 adds the others, in src/preview/page/samples. */
const PREVIEWED_COMPONENTS: ReadonlyArray<string> = ["button"]

/** Edits a component, one part at a time. */
export function ComponentPanel({ component, part }: FoundPart) {
  const viewStore = useViewStore()
  const isMissing =
    useView(({ previewView }) => previewView === "component") &&
    !PREVIEWED_COMPONENTS.includes(component.id)
  const id = useId()
  return (
    <>
      {isMissing && (
        <p className="rounded-lg bg-muted px-3 py-2 text-xs">
          The Component preview does not show {component.label} yet. Look at the
          example pages, such as Dashboard, to see your changes.
        </p>
      )}
      <div className="grid gap-2">
        <Label htmlFor={id}>Part</Label>
        <PartSelect
          id={id}
          parts={component.parts}
          value={part.ruleId}
          onChange={(ruleId) =>
            viewStore.setState({
              selection: {
                kind: "component",
                componentId: component.id,
                ruleId,
              },
            })
          }
        />
      </div>
      {/* The key gives each part a field of its own: text and undo steps. */}
      <ClassListField key={part.ruleId} part={part} />
    </>
  )
}
