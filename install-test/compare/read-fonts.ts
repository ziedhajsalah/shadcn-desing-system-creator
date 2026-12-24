import type { ComparedComponent } from "./component"
import type { DrawnFont } from "./dev-tools"
import type { PageStyles } from "./read-styles"
import type { SamplePage } from "./sample-page"

/**
 * The fonts that the browser really draws the text of each element with. A font
 * that does not load still has its name in the computed styles.
 */
export async function readFontsOf(
  { devTools }: SamplePage,
  { samples, elements }: Pick<ComparedComponent, "samples" | "elements">
): Promise<PageStyles> {
  const read = await Promise.all(
    Object.entries(elements)
      // The developer tools only know the fonts of real elements.
      .filter(([, selector]) => !selector.includes("::"))
      .map(async ([element, selector]) => {
        const nodes = await devTools.find(samples, selector)
        return Promise.all(
          nodes.map(async (node, index) => ({
            sample: samples[index] ?? "",
            element,
            rules: [],
            states: [],
            values:
              node === null ? null : [name(await devTools.readFonts(node))],
          }))
        )
      })
  )
  return { properties: ["(the font of the text)"], elements: read.flat() }
}

function name(fonts: ReadonlyArray<DrawnFont>): string {
  const missing = fonts.find(({ isWebFont }) => !isWebFont)
  // On both pages it would be the same one, and the test would pass.
  if (missing) {
    throw new Error(`A font did not load, so the text has ${missing.name}.`)
  }
  return fonts.map((font) => font.name).join(" and ")
}
