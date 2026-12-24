import { SAME_AS_BODY } from "@/domain/font-choice"
import { useDesignStore } from "@/editor/state/editor-context"
import { useSharedToken } from "@/editor/state/use-editable-value"
import { groupByType, listCodeFonts } from "./font-options"
import { FontSelect } from "./font-select"
import type { ThemeSection } from "./theme-section"

export const fonts: ThemeSection = {
  id: "fonts",
  label: "Fonts",
  tokenIds: ["font-heading", "font-sans", "font-mono"],
  Panel: FontsPanel,
}

function FontsPanel() {
  const { catalog } = useDesignStore()
  const allFonts = groupByType(catalog.fonts)
  const code = useSharedToken("font-mono")

  return (
    <>
      <FontSelect
        label="Heading"
        description="Titles of cards, dialogs and pages. The example pages show it."
        editable={useSharedToken("font-heading")}
        options={[
          { items: [{ value: SAME_AS_BODY, label: "Same as body" }] },
          ...allFonts,
        ]}
      />
      <FontSelect
        label="Body"
        description="All other text."
        editable={useSharedToken("font-sans")}
        options={allFonts}
      />
      <FontSelect
        label="Code"
        description={
          <>
            Text with the class <code>font-mono</code>, such as the order
            numbers on the Dashboard page.
          </>
        }
        editable={code}
        options={listCodeFonts(code.startValue, catalog.fonts)}
      />
    </>
  )
}
