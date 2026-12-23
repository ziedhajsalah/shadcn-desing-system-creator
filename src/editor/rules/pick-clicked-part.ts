import type { Catalog, CatalogPart, RuleId } from "@/domain/catalog"
import { findPart } from "@/domain/find-part"
import type { FoundPart } from "@/domain/find-part"

/** What says most about one element, first. */
const KINDS: ReadonlyArray<CatalogPart["kind"]> = [
  "variant",
  "size",
  "part",
  "base",
]

/**
 * The part to edit after a click, or undefined if nothing there can be edited.
 * `ruleNames` has the names on the clicked element and on each one around it,
 * from the inside out. The first element with a rule counts.
 *
 * That element often has several rules, such as "Base", "Variant outline" and
 * "Size lg". Then the part that is selected now stays if it is one of them, and
 * someone who works on sizes gets the size. Everyone else gets the variant.
 *
 * "Base" is different, because every button has it: if it stayed, a click on a
 * button would never do anything after choosing "Button" on the left. So a click
 * only selects it when the element has no other rule. The same goes for a part with
 * variants of its own, such as the list of Tabs. What its variants set wins, so a
 * background on the list itself would change nothing that was clicked.
 *
 * An element can also be a component inside another one: the close button of a
 * dialog is a Button. It selects "Close", because every other button selects Button.
 */
export function pickClickedPart(
  catalog: Catalog,
  ruleNames: ReadonlyArray<ReadonlyArray<RuleId>>,
  selected: FoundPart | undefined
): FoundPart | undefined {
  const onElement = ruleNames
    .map((names) => findParts(catalog, names))
    .find((parts) => parts.length > 0)
  if (!onElement) return undefined
  const found = ofOuterComponent(onElement)
  const choices = found.filter(
    ({ part }) => !isBase(part) && !hasVariant(part, found)
  )

  return (
    choices.find(({ part }) => part === selected?.part) ??
    choices.find(({ part }) => part.kind === selected?.part.kind) ??
    KINDS.flatMap((kind) => found.filter(({ part }) => part.kind === kind)).at(
      0
    )
  )
}

function findParts(
  catalog: Catalog,
  names: ReadonlyArray<RuleId>
): ReadonlyArray<FoundPart> {
  // Some names have no rule: shadcn's CLI uses them for other things.
  return names
    .map((name) => findPart(catalog, name))
    .filter((found) => found !== undefined)
}

/** Without the parts of a component that another one uses for a part of its own. */
function ofOuterComponent(
  found: ReadonlyArray<FoundPart>
): ReadonlyArray<FoundPart> {
  const inner = found.find(({ part }) => isBase(part))?.component
  const outer = found.filter(({ component }) => component !== inner)
  return outer.length > 0 ? outer : found
}

function isBase({ kind }: CatalogPart): boolean {
  return kind === "base"
}

/** Whether the same element also has a variant or a size of this part. */
function hasVariant(
  { ruleId }: CatalogPart,
  onElement: ReadonlyArray<FoundPart>
): boolean {
  return onElement.some(
    ({ part }) =>
      part.ruleId.startsWith(`${ruleId}-variant-`) ||
      part.ruleId.startsWith(`${ruleId}-size-`)
  )
}
