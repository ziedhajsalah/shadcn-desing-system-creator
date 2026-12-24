import { expectSameLook } from "./compare/expect-same-look"
import { conflicting, edited, older, overlapping } from "./designs"
import { test } from "./test"

/*
 * What the preview shows has to be what gets installed. So these tests compare
 * every computed CSS property of the samples, in every state, on both pages, and
 * the fonts and icons that the browser really draws. Each file in compare/ that
 * describes a component says which samples and elements. On a phone they are
 * compared at rest.
 *
 * Not compared:
 * - CSS variables, because they only matter through the properties that use them.
 *   Those of an animation are compared, because it is not running then.
 * - Pseudo-elements that no component names, such as ::selection. The others, such
 *   as the ::placeholder of Input, are compared like elements.
 *
 * These designs start with Nova. For the other styles, see every-style.spec.ts.
 */

for (const design of [
  edited,
  overlapping,
  conflicting,
  // Of an older version, with other components.
  older,
]) {
  test(`The components look the same after an install: ${design.name}`, async ({
    openBoth,
  }) => {
    await expectSameLook(await openBoth(design))
  })
}
