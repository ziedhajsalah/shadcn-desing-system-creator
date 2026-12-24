import type { ColorTokenId } from "@/domain/catalog"
import type { FigmaTokenId } from "@/domain/figma-tokens"
import { tokenLabel } from "@/editor/theme/token-label"
import { listNames } from "@/lib/list-names"
import { NoteList } from "./note-list"

interface FigmaNotesProps {
  /** The variables that the files do not have. */
  readonly leftOut: ReadonlyArray<FigmaTokenId>
  /** The colours that Figma cannot show as they are. */
  readonly outsideSrgb: ReadonlyArray<ColorTokenId>
}

/** What a person has to know before importing the files into Figma. */
export function FigmaNotes({ leftOut, outsideSrgb }: FigmaNotesProps) {
  const fonts = leftOut.filter((id) => id.startsWith("font-"))
  const others = leftOut.filter((id) => !fonts.includes(id))

  return (
    <NoteList>
      <li>You need a paid or Education plan: Figma’s free one has no modes.</li>
      <li>
        If Dark comes first, right-click Light and choose “Set as default”.
      </li>
      <li>To update later, right-click each mode and choose “Import mode”.</li>
      {fonts.length > 0 && (
        <li>
          Not included: {listNames(fonts.map(tokenLabel))}. Figma needs one
          font, not the system default.
        </li>
      )}
      {others.length > 0 && (
        <li>
          Not included: {listNames(others.map(tokenLabel))}. Figma has nothing
          for such a value.
        </li>
      )}
      {outsideSrgb.length > 0 && (
        <li>
          Figma only imports sRGB colours, so it gets the nearest one for{" "}
          {listNames(outsideSrgb.map(tokenLabel))}.
        </li>
      )}
    </NoteList>
  )
}
