import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import { FigmaNotes } from "./figma-notes"

// Only another catalog can have such values, so e2e/figma.spec.ts has the rest.
it("names what the files leave out, fonts apart from the rest", () => {
  const notes = renderToStaticMarkup(
    <FigmaNotes
      leftOut={["primary", "radius", "font-heading", "font-mono"]}
      outsideSrgb={[]}
    />
  )

  expect(notes).toContain("Not included: Heading font and Code font.")
  expect(notes).toContain("Not included: Main colour and Radius.")
  expect(notes).not.toContain("sRGB")
})
