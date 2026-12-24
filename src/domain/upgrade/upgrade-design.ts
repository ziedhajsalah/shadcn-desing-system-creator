import type { Catalog, CatalogFont, RuleId } from "@/domain/catalog"
import type { DesignError } from "@/domain/design-error"
import type { DesignSystem } from "@/domain/design-schema"
import { readFontChoice } from "@/domain/font-choice"
import { parseDesign } from "@/domain/parse-design"
import { ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import { findStyle, startingStyle } from "@/domain/starting-style"
import { compareComponents } from "./compare-components"
import { compareIcons } from "./compare-icons"
import { compareThemes } from "./compare-themes"
import type { DesignChanges } from "./design-changes"
import { mergeClasses } from "./merge-classes"

export interface Upgrade {
  /** The design in the new version. What is still changed in it is the person's. */
  readonly design: DesignSystem
  readonly changes: DesignChanges
}

/** Whether the design is of another version, and that one has its style. */
export function canUpgrade(design: DesignSystem, to: Catalog): boolean {
  return (
    design.catalogVersion !== to.version &&
    findStyle(to, design.style) !== undefined
  )
}

/**
 * Moves a design to another version of shadcn's files. What the person changed
 * stays, and everything else is as in the new version. Fails if that one does not
 * have the style.
 *
 * A change to something that the new version lacks goes. `changes` says so.
 */
export function upgradeDesign(
  design: DesignSystem,
  from: Catalog,
  to: Catalog
): Result<Upgrade, DesignError> {
  const { tokens, rules } = design
  const upgraded = parseDesign(
    {
      ...design,
      catalogVersion: to.version,
      tokens: { ...tokens, shared: upgradeFonts(tokens.shared, from, to) },
      rules: upgradeRules(rules, startingStyle(design, from).rules, to, design),
    },
    () => to
  )
  if (!upgraded.ok) return upgraded

  const before = { design, catalog: from }
  const after = { design: upgraded.value, catalog: to }
  return ok({
    design: after.design,
    changes: {
      theme: compareThemes(before, after),
      components: compareComponents(before, after),
      icons: compareIcons(before, after),
    },
  })
}

type SharedEdits = DesignSystem["tokens"]["shared"]
type Rules = DesignSystem["rules"]

/** A font can have another value in the new version, and is still the same font. */
function upgradeFonts(
  shared: SharedEdits,
  from: Catalog,
  to: Catalog
): SharedEdits {
  return Object.fromEntries(
    Object.entries(shared).flatMap(([id, value]) => {
      const choice = readFontChoice(value, from.fonts)
      if (choice.kind !== "catalog") return [[id, value]]
      const font = findFont(to, choice.font)
      return font ? [[id, font.value]] : []
    })
  )
}

function findFont({ fonts }: Catalog, { id }: CatalogFont) {
  return fonts.find((font) => font.id === id)
}

function upgradeRules(
  rules: Rules,
  startRules: Rules,
  to: Catalog,
  { style }: DesignSystem
): Rules {
  const nextRules: Rules = findStyle(to, style)?.rules ?? {}
  return Object.fromEntries(
    (Object.entries(rules) as Array<[RuleId, string]>).flatMap(([id, own]) => {
      const start = startRules[id] ?? ""
      const next = nextRules[id]
      if (next === undefined) return []
      return [[id, next === start ? own : mergeClasses({ start, own, next })]]
    })
  )
}
