import { useState } from "react"
import { flushSync } from "react-dom"
import { Accordion } from "@/components/ui/accordion"
import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import type { ColorTokenId } from "@/domain/catalog"
import { hasColorEdits } from "@/domain/edit-design"
import { ColorSchemeSwitch } from "@/editor/controls/color-scheme-switch"
import { useDesign, useView, useViewStore } from "@/editor/state/editor-context"
import type { ThemeSection } from "@/editor/theme/theme-section"
import type { ColorScheme } from "@/preview/protocol"
import { ColorGroupItem } from "./color-group-item"
import { COLOR_GROUPS } from "./color-groups"
import { ContrastReport } from "./contrast-report"
import { colorFieldId } from "./theme-color-field"

export const colors: ThemeSection = {
  id: "colors",
  label: "Colours",
  tokenIds: COLOR_TOKEN_IDS,
  resetLabel: "Reset light and dark",
  Panel: ColorsPanel,
}

/**
 * Edits the mode that the preview shows, so that every change can be seen. The
 * bars above and below the colours stay in view: which mode it is, and whether
 * a change made a text hard to read, matter wherever someone has scrolled to.
 */
function ColorsPanel() {
  const viewStore = useViewStore()
  const scheme = useView(({ colorScheme }) => colorScheme)
  const [openGroups, setOpenGroups] = useState([COLOR_GROUPS[0].id])

  function goToColor(colorScheme: ColorScheme, id: ColorTokenId) {
    const group = COLOR_GROUPS.find((candidate) =>
      candidate.colors.some((color) => color.id === id)
    )
    // A field in a closed group cannot have the focus, so open it first.
    flushSync(() => {
      viewStore.setState({ colorScheme })
      if (group) setOpenGroups((open) => [...new Set([...open, group.id])])
    })
    document.getElementById(colorFieldId(id))?.focus()
  }

  return (
    // Keeps what gets the focus clear of the bar below, also when its list is open.
    <div className="-m-4 [--bars-below:--spacing(64)]">
      <div className="sticky top-11 z-10 flex h-11 items-center justify-between border-b bg-background px-4">
        You are editing
        <ColorSchemeSwitch
          label="Colours to edit"
          changed={{
            light: useDesign((design) => hasColorEdits(design, "light")),
            dark: useDesign((design) => hasColorEdits(design, "dark")),
          }}
        />
      </div>
      {/* The browser's own search on the page finds colours in closed groups. */}
      <Accordion
        multiple
        // The same for the bars above.
        className="[--bars-above:--spacing(24)]"
        hiddenUntilFound
        value={openGroups}
        onValueChange={setOpenGroups}
      >
        {COLOR_GROUPS.map((group) => (
          <ColorGroupItem key={group.id} group={group} scheme={scheme} />
        ))}
      </Accordion>
      <div className="sticky bottom-0 z-10 border-t bg-background [--bars-above:0px] [--bars-below:0px]">
        <ContrastReport onGoToColor={goToColor} />
      </div>
    </div>
  )
}
