import { currentCatalog } from "@/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { resolveDesign } from "@/domain/resolve-design"
import type { ColorScheme } from "@/preview/protocol"
import type { ComparedComponent, ComponentState } from "./component"
import { trackCoverage } from "./coverage"
import { findDifferences } from "./find-differences"
import type { StyleDifference } from "./find-differences"
import { fromCatalog } from "./from-catalog"
import { readStyles } from "./read-styles"
import type { PageStyles } from "./read-styles"
import type { SamplePage } from "./sample-page"
import { createStateSwitch } from "./state-switch"
import { takeShownStates } from "./take-shown-states"

export interface Difference extends StyleDifference {
  readonly state: string
  readonly scheme: ColorScheme
}

export interface Comparison {
  readonly differences: ReadonlyArray<Difference>
  /** How many values were compared. */
  readonly compared: number
  /** What the preview should have shown and did not. */
  readonly missing: ReadonlyArray<string>
}

/** The same design on both pages. */
export interface ComparedPages {
  readonly design: DesignSystem
  readonly preview: SamplePage
  readonly installed: SamplePage
}

export const COLOR_SCHEMES: ReadonlyArray<ColorScheme> = ["light", "dark"]

/** Compares every sample in every state, in light and dark. */
export async function compareComponent(
  component: ComparedComponent,
  { design, preview, installed }: ComparedPages
): Promise<Comparison> {
  const [statesInSamples] = await Promise.all([
    takeShownStates(preview.html, component),
    takeShownStates(installed.html, component),
  ])
  const [readPreview, readInstalled] = await Promise.all([
    createReader(component, preview),
    createReader(component, installed),
  ])
  const { parts, states } = fromCatalog(component.id)
  const differences: Array<Difference> = []
  const coverage = trackCoverage(component, {
    rules: resolveDesign(design, currentCatalog).rules,
    ruleIds: parts.map(({ ruleId }) => ruleId),
    states,
    statesInSamples,
  })
  let compared = 0

  for (const scheme of COLOR_SCHEMES) {
    await Promise.all([
      preview.setColorScheme(scheme),
      installed.setColorScheme(scheme),
    ])
    let atRest: PageStyles | null = null
    for (const state of component.states) {
      const [ours, theirs] = await Promise.all([
        readPreview(state),
        readInstalled(state),
      ])
      atRest ??= ours
      coverage.add(state, ours, atRest)

      const result = findDifferences(ours, theirs)
      compared += result.compared
      for (const difference of result.differences) {
        differences.push({ ...difference, state: state.name, scheme })
      }
    }
  }
  return { differences, compared, missing: coverage.findMissing() }
}

async function createReader(
  component: ComparedComponent,
  page: SamplePage
): Promise<(state: ComponentState) => Promise<PageStyles>> {
  const showState = await createStateSwitch(page, component)
  return async (state) => {
    await showState(state)
    return readStyles(page.html, component)
  }
}
