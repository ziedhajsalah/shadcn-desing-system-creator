import type { IconLibraryId, RuleId } from "@/domain/catalog"
import type { TokenId } from "@/domain/edit-design"

/** What looks or works in another way after an upgrade. */
export interface DesignChanges {
  readonly theme: ReadonlyArray<ThemeChange>
  readonly components: ReadonlyArray<ComponentChange>
  /** Null if the components have icons of the same library. */
  readonly icons: IconsChange | null
}

export interface IconsChange {
  readonly from: IconLibraryId
  readonly to: IconLibraryId
}

export type ThemeGroup = "shared" | "light" | "dark"

export interface ThemeChange {
  readonly group: ThemeGroup
  readonly id: TokenId
  readonly from: string
  readonly to: string
  /** Whether `from` is the person's own value, which the new version lacks. */
  readonly isEditLost: boolean
}

/** Whether both versions have something, or only the new or the old one. */
export type ChangeKind = "changed" | "new" | "gone"

export interface ComponentChange {
  readonly kind: ChangeKind
  readonly id: string
  readonly label: string
  /** Whether shadcn changed the code of the component. */
  readonly hasNewCode: boolean
  readonly parts: ReadonlyArray<PartChange>
}

export interface PartChange {
  readonly kind: ChangeKind
  readonly ruleId: RuleId
  readonly label: string
  readonly removed: ReadonlyArray<string>
  readonly added: ReadonlyArray<string>
  /** Whether the person had changed this part too. */
  readonly isEdited: boolean
}

export function hasChanges({
  theme,
  components,
  icons,
}: DesignChanges): boolean {
  return theme.length > 0 || components.length > 0 || icons !== null
}
