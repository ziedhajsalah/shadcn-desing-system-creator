import type { ReactNode } from "react"
import type { ColorScheme } from "@/preview/protocol"

/**
 * What a control for one kind of value needs. It puts itself into the grid of a
 * `PropertyLine`: its first element on the line of the label, and a `SubLine` for
 * each thing below that.
 */
export interface PropertyControlProps<TValue> {
  /** For the element that the label is for. It is there with and without a value. */
  readonly id: string
  readonly labelId: string
  readonly descriptionId: string
  /** Null if there is none, and if there is one that no control can show. */
  readonly value: TValue | null
  /** To show quietly while there is no value: what the part looks like now. */
  readonly inherited: TValue | null
  /** To show when there is neither: one word, such as "Not set". */
  readonly emptyText: string
  /** The mode that the value is seen in. */
  readonly scheme: ColorScheme
  /** Null removes the value. All changes until `onChangeEnd` are one step. */
  readonly onChange: (value: TValue | null) => void
  readonly onChangeEnd: () => void
}

/** For a control whose values each have a name. */
export interface Choice<TId extends string> {
  readonly id: TId
  readonly label: string
  /** For the control itself, if the label is too long for it. */
  readonly shortLabel?: string
  /** In the list only, such as the size in pixels. */
  readonly hint?: ReactNode
}
