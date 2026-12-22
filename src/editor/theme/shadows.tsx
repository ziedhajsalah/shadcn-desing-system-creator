import { useState } from "react"
import { SHADOW_TOKEN_IDS } from "@/domain/catalog"
import type { ShadowTokenId } from "@/domain/catalog"
import { ShadowEditor } from "@/editor/shadow/shadow-editor"
import { ShadowSizePicker } from "@/editor/shadow/shadow-size-picker"
import type { ThemeSection } from "./theme-section"

export const shadows: ThemeSection = {
  id: "shadows",
  label: "Shadows",
  tokenIds: SHADOW_TOKEN_IDS,
  Panel: ShadowsPanel,
}

function ShadowsPanel() {
  const [size, setSize] = useState<ShadowTokenId>("shadow-sm")
  return (
    <>
      <ShadowSizePicker value={size} onChange={setSize} />
      <ShadowEditor key={size} id={size} />
    </>
  )
}
