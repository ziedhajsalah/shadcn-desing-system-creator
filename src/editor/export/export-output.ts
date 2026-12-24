import type { ComponentType } from "react"
import type { FontSelection } from "@/domain/theme-fonts"

/** One way to take a design out of the editor, with a tab of its own. */
export interface ExportOutput {
  readonly id: string
  /** On the tab. */
  readonly label: string
  /** Only exists while its tab is open. */
  readonly Panel: ComponentType<OutputPanelProps>
}

export interface OutputPanelProps {
  /** Opens another tab, for an output that has what this one lacks. */
  readonly showOutput: (id: ExportOutput["id"]) => void
  /** The same for every output, because it depends on the person's project. */
  readonly fonts: FontSelection
  readonly onFontsChange: (fonts: FontSelection) => void
}
