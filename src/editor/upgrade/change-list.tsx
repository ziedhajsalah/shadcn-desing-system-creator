import { useId } from "react"
import type { ReactNode } from "react"
import { iconLibraries } from "@/catalog/icon-libraries"
import type { Catalog } from "@/domain/catalog"
import { changedComponents } from "@/domain/changed-components"
import type { DesignSystem } from "@/domain/design-schema"
import { hasTokenEdits } from "@/domain/edit-design"
import { hasChanges } from "@/domain/upgrade/design-changes"
import type { Upgrade } from "@/domain/upgrade/upgrade-design"
import { themeSections } from "@/editor/theme/theme-sections"
import { ChangeItem } from "./change-item"
import { ComponentChangeItems } from "./component-change-items"
import { ThemeChangeItem } from "./theme-change-item"

interface ChangeListProps {
  readonly upgrade: Upgrade
  /** The version that the design has, and the one that it gets. */
  readonly from: Catalog
  readonly to: Catalog
}

/** Everything that an upgrade changes in a design, and what stays. */
export function ChangeList({ upgrade, from, to }: ChangeListProps) {
  const { design, changes } = upgrade
  const { components, icons } = changes
  const kept = namesOfChanges(design, to)
  return (
    <>
      {!hasChanges(changes) && (
        <p>
          Nothing that you can see changes in this design. It only gets the
          newest files.
        </p>
      )}
      {changes.theme.length > 0 && (
        <ChangeSection title="Theme">
          {changes.theme.map((change) => (
            <ThemeChangeItem
              key={`${change.group} ${change.id}`}
              change={change}
              from={from}
              to={to}
            />
          ))}
        </ChangeSection>
      )}
      {(components.length > 0 || icons) && (
        <ChangeSection title="Components">
          {icons && (
            <ChangeItem
              name="Icons"
              note="The install command still uses the icons of your project."
              removed={iconLibraries[icons.from].label}
              added={iconLibraries[icons.to].label}
            />
          )}
          {components.map((change) => (
            <ComponentChangeItems key={change.id} change={change} />
          ))}
        </ChangeSection>
      )}
      {kept.length > 0 && (
        <p>
          <strong className="font-medium">Your own changes stay:</strong>{" "}
          {kept.join(", ")}.
        </p>
      )}
    </>
  )
}

/** What the person changed, as the list on the left calls it. */
function namesOfChanges(design: DesignSystem, catalog: Catalog): Array<string> {
  return [
    ...themeSections
      .filter(({ tokenIds }) => hasTokenEdits(design, tokenIds))
      .map(({ label }) => label),
    ...changedComponents(design, catalog),
  ]
}

interface ChangeSectionProps {
  readonly title: string
  readonly children: ReactNode
}

function ChangeSection({ title, children }: ChangeSectionProps) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="grid gap-2">
      <h3 id={id} className="font-medium">
        {title}
      </h3>
      <ul className="grid divide-y rounded-lg border">{children}</ul>
    </section>
  )
}
