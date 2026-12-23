import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { lineWidthNotation } from "./utility/line-width-notation"

/**
 * In pixels. In the focus state it is the focus ring. In the default state it is
 * the line around a card, a menu or a dialog, which have no border.
 */
export const ringWidth = createUtilityAdapter({
  id: "ring-width",
  label: "Ring width",
  kind: "pixels",
  utility: "ring",
  exampleValue: "0",
  notation: {
    read: lineWidthNotation.read,
    // `ring` is the same, but shadcn writes `ring-1`.
    write: (pixels) => (pixels === 1 ? "1" : lineWidthNotation.write(pixels)),
  },
})
