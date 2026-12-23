import type { DesignSystem } from "@/domain/design-schema"
import type { ColorScheme } from "@/preview/protocol"
import { checkSelectors } from "./check-selectors"
import type { ComparedComponent, ComponentState } from "./component"
import { trackCoverage } from "./coverage"
import { findDifferences } from "./find-differences"
import type { StyleDifference } from "./find-differences"
import { readStyles } from "./read-styles"
import type { PageStyles } from "./read-styles"
import type { SamplePage } from "./sample-page"
import { createStateSwitch } from "./state-switch"

export interface Difference extends StyleDifference {
  readonly state: string
  readonly scheme: ColorScheme
}

export interface Comparison {
  readonly differences: ReadonlyArray<Difference>
  /** How many values were compared. */
  readonly compared: number
}

export const COLOR_SCHEMES: ReadonlyArray<ColorScheme> = ["light", "dark"]

/** The same design in the preview and in the project that it is installed in. */
export interface BothPages {
  readonly preview: SamplePage
  readonly installed: SamplePage
}

/** Compares every sample in every state, in light and dark. */
export async function compareComponent(
  component: ComparedComponent,
  design: DesignSystem,
  { preview, installed }: BothPages
): Promise<Comparison> {
  await checkSelectors(preview, component)
  const [readPreview, readInstalled] = await Promise.all([
    createReader(component, preview),
    createReader(component, installed),
  ])
  const differences: Array<Difference> = []
  const coverage = trackCoverage(component, design)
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
      coverage.add(state.name, ours, atRest)

      const result = findDifferences(ours, theirs)
      compared += result.compared
      for (const difference of result.differences) {
        differences.push({ ...difference, state: state.name, scheme })
      }
    }
  }
  coverage.check()
  return { differences, compared }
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
