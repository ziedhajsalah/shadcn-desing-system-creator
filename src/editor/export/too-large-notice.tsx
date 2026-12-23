import { findPart, nameOf } from "@/domain/find-part"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { LeftOutNotice } from "./left-out-notice"
import { longestRule } from "./longest-rule"

interface TooLargeNoticeProps {
  /** Such as "It needs 12% more room than a command has." */
  readonly size: string
  readonly onShowCss: () => void
}

/** Why there is no install command for a large design, and what to do. */
export function TooLargeNotice({ size, onShowCss }: TooLargeNoticeProps) {
  const { catalog } = useDesignStore()
  const longest = findPart(catalog, useDesign(longestRule))

  return (
    <LeftOutNotice
      title="This design is too large for an install command."
      action="Show the CSS"
      onAction={onShowCss}
    >
      {size}{" "}
      {longest &&
        `To get the command, shorten the longest lists of classes. The longest one is in ${nameOf(longest)}. `}
      The CSS still has the whole theme, without the component changes.
    </LeftOutNotice>
  )
}
