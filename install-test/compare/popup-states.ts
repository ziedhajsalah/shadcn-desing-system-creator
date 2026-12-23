import { otherState } from "./component"
import type { ComponentState } from "./component"

/**
 * What Base UI writes on a popup while it opens and closes. The samples hold one
 * open, but its rules also have an animation for closing, and for each side of the
 * trigger that it can open on. No control edits those.
 */
export function popupStates({
  on,
  sides = [],
}: {
  /** The names of the elements that move. */
  readonly on: ReadonlyArray<string>
  readonly sides?: ReadonlyArray<string>
}): Array<ComponentState> {
  return [
    otherState("closing", {
      on,
      attributes: { "data-open": null, "data-closed": "" },
    }),
    ...sides.map((side) =>
      otherState(`opening on the ${side}`, {
        on,
        attributes: { "data-side": side },
      })
    ),
  ]
}
