import type { ComponentProps } from "react"
import { Input } from "@/catalog/2026-12/preview/input"
import { SampleSection } from "./layout/sample-section"
import { SampleTable } from "./layout/sample-table"
import { showState } from "./layout/shown-state"
import type { ShownState } from "./layout/shown-state"

const STATES = [
  "default",
  "hover",
  "focus",
  "disabled",
  "invalid",
] as const satisfies ReadonlyArray<ShownState>

/** Input has classes of its own for a placeholder and for a file. */
const CONTENTS = {
  placeholder: { placeholder: "Placeholder" },
  text: { defaultValue: "Text" },
  file: { type: "file" },
} as const satisfies Readonly<Record<string, ComponentProps<typeof Input>>>

const CONTENT_NAMES = ["placeholder", "text", "file"] as const

/** Input in every state, with each kind of content. */
export function InputSample() {
  return (
    <SampleSection title="Input">
      <SampleTable
        className="w-full min-w-xl"
        label="Input states"
        rowKind="State"
        rows={STATES}
        columnKind="Content"
        columns={CONTENT_NAMES}
        nameOf={(state, content) => `input/${content}/${state}`}
        renderSample={(state, content) => (
          <Input
            aria-label="Input"
            {...CONTENTS[content]}
            {...showState(state)}
          />
        )}
      />
    </SampleSection>
  )
}
