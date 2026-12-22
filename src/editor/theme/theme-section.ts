import type { ComponentType } from "react"
import type { TokenId } from "@/domain/edit-design"

/** One entry under "Theme" in the editor. */
export interface ThemeSection {
  readonly id: string
  readonly label: string
  /**
   * The variables that its panel edits. The editor uses them to mark the section
   * as changed and to reset it. A colour counts in both light and dark.
   */
  readonly tokenIds: ReadonlyArray<TokenId>
  /** What the reset button says, if "Reset" is not clear enough. */
  readonly resetLabel?: string
  /** The controls. The editor adds the title and the reset button. */
  readonly Panel: ComponentType
}
