import type {
  Catalog,
  CatalogComponent,
  CatalogPart,
  RuleId,
} from "@/domain/catalog"

export interface FoundPart {
  readonly component: CatalogComponent
  readonly part: CatalogPart
}

/** The component and the part that a rule belongs to. */
export function findPart(
  { components }: Catalog,
  ruleId: RuleId | null
): FoundPart | undefined {
  for (const component of components) {
    const part = component.parts.find(
      (candidate) => candidate.ruleId === ruleId
    )
    if (part) return { component, part }
  }
  return undefined
}

/** Such as "Button, Size lg". */
export function nameOf({ component, part }: FoundPart): string {
  return `${component.label}, ${part.label}`
}
