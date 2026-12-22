import type { ColorTokenId } from "@/domain/catalog"
import type { ContrastWarning } from "@/domain/color/contrast-warnings"
import type { ColorScheme } from "@/preview/protocol"
import { colorLabel } from "./color-groups"
import { NEEDED, formatRatio, otherBackgrounds } from "./describe-contrast"

export type GoToColor = (scheme: ColorScheme, id: ColorTokenId) => void

interface ContrastWarningItemProps {
  readonly warning: ContrastWarning
  readonly onGoToColor: GoToColor
}

/** One text that is hard to read. Its colours lead to their fields. */
export function ContrastWarningItem({
  warning,
  onGoToColor,
}: ContrastWarningItemProps) {
  const { scheme, text, worst, startRatio } = warning
  const { background, textOpacity, seenIn } = worst.pair
  const others = otherBackgrounds(warning)
  const link = { scheme, onGoToColor }

  return (
    <li className="grid gap-0.5 text-xs text-muted-foreground">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <ColorLink {...link} id={text} />
        <span>in {scheme}</span>
      </div>
      <p>
        <strong className="font-medium text-foreground">
          {formatRatio(worst.ratio)}
        </strong>
        {textOpacity && ` at ${textOpacity * 100}% opacity`} on{" "}
        {background === text ? (
          "its own tint"
        ) : (
          <ColorLink {...link} id={background} />
        )}
        , needs {NEEDED}.
        {startRatio && ` It was ${formatRatio(startRatio)} before your change.`}
      </p>
      <p>Seen in: {seenIn}.</p>
      {others.length > 0 && <p>Also too low on: {others.join(", ")}.</p>}
    </li>
  )
}

interface ColorLinkProps {
  readonly id: ColorTokenId
  readonly scheme: ColorScheme
  readonly onGoToColor: GoToColor
}

function ColorLink({ id, scheme, onGoToColor }: ColorLinkProps) {
  return (
    <button
      type="button"
      className="rounded-sm text-left font-medium text-foreground underline decoration-foreground/30 underline-offset-3 outline-none hover:decoration-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      onClick={() => onGoToColor(scheme, id)}
    >
      <span className="sr-only">Go to </span>
      {colorLabel(id)}
      <span className="sr-only"> in {scheme}</span>
    </button>
  )
}
