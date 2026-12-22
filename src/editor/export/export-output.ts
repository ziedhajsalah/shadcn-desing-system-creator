import type { ComponentType } from "react"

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
}
