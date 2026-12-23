import type { ColorTokenId } from "@/domain/catalog"
import type { FigmaTokenId } from "@/domain/figma-tokens"
import { colorLabel } from "@/editor/theme/colors/color-groups"
import { listNames } from "./list-names"

interface FigmaNotesProps {
  /** The variables that the files do not have. */
  readonly leftOut: ReadonlyArray<FigmaTokenId>
  /** The colours that Figma cannot show as they are. */
  readonly outsideSrgb: ReadonlyArray<ColorTokenId>
}

const SHARED_LABELS: Readonly<
  Record<Exclude<FigmaTokenId, ColorTokenId>, string>
> = {
  radius: "Radius",
  spacing: "Spacing",
  "font-heading": "Heading font",
  "font-sans": "Body font",
  "font-mono": "Code font",
}

/** What a person has to know before importing the files into Figma. */
export function FigmaNotes({ leftOut, outsideSrgb }: FigmaNotesProps) {
  const fonts = leftOut.filter((id) => id.startsWith("font-"))
  const others = leftOut.filter((id) => !fonts.includes(id))

  return (
    <ul className="grid list-disc gap-2 pl-4 text-muted-foreground marker:text-muted-foreground/60">
      <li>You need a paid or Education plan: Figma’s free one has no modes.</li>
      <li>
        If Dark comes first, right-click Light and choose “Set as default”.
      </li>
      <li>To update later, right-click each mode and choose “Import mode”.</li>
      {fonts.length > 0 && (
        <li>
          Not included: {listNames(fonts.map(labelOf))}. Figma needs one font,
          not the system default.
        </li>
      )}
      {others.length > 0 && (
        <li>
          Not included: {listNames(others.map(labelOf))}. Figma has nothing for
          such a value.
        </li>
      )}
      {outsideSrgb.length > 0 && (
        <li>
          Figma only imports sRGB colours, so it gets the nearest one for{" "}
          {listNames(outsideSrgb.map(labelOf))}.
        </li>
      )}
    </ul>
  )
}

function labelOf(id: FigmaTokenId): string {
  return isShared(id) ? SHARED_LABELS[id] : colorLabel(id)
}

function isShared(id: FigmaTokenId): id is keyof typeof SHARED_LABELS {
  return id in SHARED_LABELS
}
