import type { Catalog } from "@/domain/catalog"
import type { ThemeChange } from "@/domain/upgrade/design-changes"
import { ChangeItem } from "./change-item"
import { describeValue, nameToken } from "./describe-token"

interface ThemeChangeItemProps {
  readonly change: ThemeChange
  /** The version that the design has, and the one that it gets. */
  readonly from: Catalog
  readonly to: Catalog
}

export function ThemeChangeItem({ change, from, to }: ThemeChangeItemProps) {
  const isColor = change.group !== "shared"
  return (
    <ChangeItem
      name={nameToken(change)}
      note={
        change.isEditLost &&
        "The new version does not have what you chose. You can choose another one after the upgrade."
      }
      removed={
        <>
          {isColor && <Swatch color={change.from} />}
          {describeValue(change, change.from, from)}
        </>
      }
      added={
        <>
          {isColor && <Swatch color={change.to} />}
          {describeValue(change, change.to, to)}
        </>
      }
    />
  )
}

function Swatch({ color }: { readonly color: string }) {
  return (
    <span
      aria-hidden
      className="mr-1.5 inline-block size-3 rounded-sm border border-input align-[-0.125rem]"
      style={{ backgroundColor: color }}
    />
  )
}
