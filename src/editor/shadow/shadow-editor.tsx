import { useId, useState } from "react"
import type { ShadowTokenId } from "@/domain/catalog"
import type { Shadow } from "@/domain/shadow/shadow"
import { ResetValueButton } from "@/editor/controls/reset-value-button"
import { SegmentedControl } from "@/editor/controls/segmented-control"
import { useEditGroup } from "@/editor/state/use-editable-value"
import { ShadowControls } from "./shadow-controls"
import { ShadowTextField } from "./shadow-text-field"
import { ShadowUses } from "./shadow-uses"
import { useShadowToken } from "./use-shadow-token"

const CHOICES = [
  { id: "shadow", label: "Shadow" },
  { id: "none", label: "None" },
] as const

/** Edits one size. Give it a `key`, because it remembers the shadow it hides. */
export function ShadowEditor({ id }: { readonly id: ShadowTokenId }) {
  const titleId = useId()
  const textFieldId = useId()
  const editable = useShadowToken(id)
  const { value, shadow, startShadow } = editable
  const group = useEditGroup()
  const [hidden, setHidden] = useState<Shadow | null>(null)
  const isNone = shadow?.length === 0

  return (
    <section aria-labelledby={titleId} className="grid gap-5">
      <div className="grid gap-1.5">
        <div className="flex h-7 items-center gap-1">
          <h3 id={titleId} className="mr-auto font-mono text-sm font-medium">
            {id}
          </h3>
          <ResetValueButton
            label={id}
            editable={editable}
            controlId={textFieldId}
          />
          <SegmentedControl
            label={`Show ${id}`}
            options={CHOICES}
            value={isNone ? "none" : "shadow"}
            onChange={(choice) => {
              if (choice === "none") {
                setHidden(shadow)
                editable.change([])
              } else {
                editable.change(hidden ?? startShadow)
              }
            }}
          />
        </div>
        <ShadowUses id={id} />
      </div>

      {shadow && !isNone && (
        <ShadowControls
          shadow={shadow}
          startShadow={startShadow}
          onChange={(next) => editable.change(next, group)}
          onChangeEnd={group.end}
        />
      )}
      {!shadow && (
        <p className="text-xs text-muted-foreground">
          There are no sliders for this value, because it is not a plain list of
          shadows. It still works. You can replace it below.
        </p>
      )}
      <ShadowTextField
        id={textFieldId}
        value={value}
        onCommit={(next) => editable.change(next)}
      />
    </section>
  )
}
