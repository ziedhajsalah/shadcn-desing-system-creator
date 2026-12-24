import type { StateId } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { resolveDesign } from "@/domain/resolve-design"
import type { ColorScheme } from "@/preview/protocol"
import { catalogOf } from "../../e2e/support/older-version"
import type { ComparedComponent, ComponentState } from "./component"
import { trackCoverage } from "./coverage"
import { findDifferences } from "./find-differences"
import type { StyleDifference } from "./find-differences"
import { fromCatalog } from "./from-catalog"
import { listPartStates } from "./part-states"
import type { PartInState } from "./part-states"
import { findElements, readStyles } from "./read-styles"
import type { PageStyles } from "./read-styles"
import type { SamplePage } from "./sample-page"
import { hideShownStates, withoutState } from "./shown-states"
import { createStateSwitch } from "./state-switch"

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

/**
 * Compares every sample in light and dark, in every state or only at rest. Only a
 * comparison of every state can say what is missing.
 */
export async function compareComponent(
  component: ComparedComponent,
  { design, preview, installed }: ComparedPages,
  which: "every state" | "at rest"
): Promise<Comparison> {
  await Promise.all([
    hideShownStates(preview.html, component),
    hideShownStates(installed.html, component),
  ])
  const catalog = catalogOf(design)
  const { parts } = fromCatalog(catalog, component.id)
  const ruleIds = parts.map(({ ruleId }) => ruleId)
  const partStates = listPartStates(ruleIds)
  const [ours, theirs] = await Promise.all([
    openReader(component, preview, partStates),
    // Its classes do not say which rule they are from.
    openReader(component, installed, []),
  ])
  const coverage = trackCoverage(component, {
    rules: resolveDesign(design, catalog).rules,
    ruleIds,
    partStates,
  })
  const states =
    which === "at rest" ? component.states.slice(0, 1) : component.states
  const differences: Array<Difference> = []
  let compared = 0

  for (const scheme of COLOR_SCHEMES) {
    await Promise.all([
      preview.setColorScheme(scheme),
      installed.setColorScheme(scheme),
    ])
    const atRest = await ours.read()
    for (const state of states) {
      const [oursInState, theirsInState] = await Promise.all([
        ours.read(state),
        theirs.read(state),
      ])
      coverage.add(state, oursInState, atRest)

      const result = findDifferences(oursInState, theirsInState)
      compared += result.compared
      for (const difference of result.differences) {
        differences.push({ ...difference, state: state.name, scheme })
      }
    }
    // The test does not put a disabled example into that state, for example. So it
    // takes the state away, to see what it changes.
    for (const id of statesIn(atRest)) {
      coverage.add({ name: id, ids: [id] }, atRest, await ours.readWithout(id))
    }
  }
  await Promise.all([ours.close(), theirs.close()])
  const missing = which === "at rest" ? [] : coverage.findMissing()
  return { differences, compared, missing }
}

interface Reader {
  /** Without a state, it reads the samples as they are at rest. */
  readonly read: (state?: ComponentState) => Promise<PageStyles>
  /** The samples at rest, without a state that some are really in. */
  readonly readWithout: (id: StateId) => Promise<PageStyles>
  /** Leaves the samples as they were. */
  readonly close: () => Promise<void>
}

async function openReader(
  component: ComparedComponent,
  page: SamplePage,
  partStates: ReadonlyArray<PartInState>
): Promise<Reader> {
  const states = await createStateSwitch(page, component)
  const elements = await findElements(page.html, component)
  const read = () => readStyles(elements, partStates)
  return {
    read: async (state) => {
      await (state ? states.show(state) : states.showNone())
      return read()
    },
    readWithout: async (id) => {
      await states.showNone()
      return withoutState(page.html, component, id, read)
    },
    close: async () => {
      await states.close()
      await elements.dispose()
    },
  }
}

/** The states that some example is really in. */
function statesIn({ elements }: PageStyles): ReadonlySet<StateId> {
  return new Set(elements.flatMap(({ states }) => states.map(({ id }) => id)))
}
