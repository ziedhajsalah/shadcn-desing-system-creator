import { currentCatalog } from "@/catalog"
import type { CatalogComponent, CatalogPart } from "@/domain/catalog"

/** What the catalog lists of a component, so that a new one is compared too. */
export interface CatalogNames extends CatalogComponent {
  /** Such as "outline". */
  readonly variants: ReadonlyArray<string>
  /** Such as "lg". */
  readonly sizes: ReadonlyArray<string>
}

export function fromCatalog(componentId: string): CatalogNames {
  const component = currentCatalog.components.find(
    ({ id }) => id === componentId
  )
  if (!component) throw new Error(`The catalog has no ${componentId}.`)
  return {
    ...component,
    variants: listNames(component, "variant"),
    sizes: listNames(component, "size"),
  }
}

/** `cn-button-size-lg` is the size "lg". */
function listNames(
  { parts }: CatalogComponent,
  kind: CatalogPart["kind"]
): Array<string> {
  return parts
    .filter((part) => part.kind === kind)
    .map(({ ruleId }) => ruleId.replace(new RegExp(`^.*?-${kind}-`), ""))
}
