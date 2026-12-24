import type { NumberRange } from "@/domain/number-range"
import { PixelControl } from "@/editor/controls/pixel-control"
import { useSharedToken } from "@/editor/state/use-editable-value"
import type { ThemeSection } from "./theme-section"

/**
 * From square to fully round. At 32px the large button is a pill even with the
 * widest spacing below, where it is 54px high. More would only cut into the
 * content of cards and dialogs.
 */
const RADIUS: NumberRange = { min: 0, max: 32, step: 1 }

/**
 * Every size is a number of these steps: the default button is 8 high. That
 * makes it 24px at the least, the smallest target that WCAG 2.2 accepts, and
 * 48px at the most, which suits touch. Beyond that, components stop fitting
 * around their text, which does not grow with them.
 */
const SPACING: NumberRange = { min: 3, max: 6, step: 0.25 }

export const radiusAndSpacing: ThemeSection = {
  id: "radius-and-spacing",
  label: "Radius and spacing",
  tokenIds: ["radius", "spacing"],
  Panel: RadiusAndSpacingPanel,
}

function RadiusAndSpacingPanel() {
  return (
    <>
      <PixelControl
        label="Radius"
        description="The corners of buttons and inputs. Cards and dialogs get 1.4 times as much."
        editable={useSharedToken("radius")}
        range={RADIUS}
      />
      <PixelControl
        label="Spacing"
        description={
          <>
            One step of Tailwind&apos;s scale for sizes, padding and gaps:{" "}
            <code>h-8</code> is 8 steps high.
          </>
        }
        editable={useSharedToken("spacing")}
        range={SPACING}
      />
    </>
  )
}
