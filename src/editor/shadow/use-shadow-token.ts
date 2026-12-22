import type { ShadowTokenId } from "@/domain/catalog"
import { formatForTheme } from "@/domain/shadow/format-shadow"
import { readShadow } from "@/domain/shadow/read-shadow"
import type { Shadow } from "@/domain/shadow/shadow"
import type { EditGroup } from "@/editor/state/design-store"
import { useSharedToken } from "@/editor/state/use-editable-value"
import type { EditableValue } from "@/editor/state/use-editable-value"

/** A shadow of the theme, both as CSS and as layers. */
export interface EditableShadow extends Omit<EditableValue, "change"> {
  /** Null if the CSS is not a shadow that the controls can show. */
  readonly shadow: Shadow | null
  readonly startShadow: Shadow
  readonly change: (shadow: Shadow, group?: EditGroup) => void
}

export function useShadowToken(id: ShadowTokenId): EditableShadow {
  const token = useSharedToken(id)
  return {
    ...token,
    shadow: read(token.value),
    startShadow: read(token.startValue) ?? [],
    change: (shadow, group) =>
      token.change(formatForTheme(shadow, token.startValue), group),
  }
}

function read(value: string): Shadow | null {
  const shadow = readShadow(value)
  return shadow.ok ? shadow.value : null
}
