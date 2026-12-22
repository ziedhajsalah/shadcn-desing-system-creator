import shadcn from "shadcn/tailwind.css?raw"
import tailwindTheme from "tailwindcss/theme.css?raw"
import animations from "tw-animate-css?raw"
import theme from "../theme.css?raw"

/** The text of every file that theme.css needs, by the name it is imported as. */
const stylesheets: ReadonlyMap<string, string> = new Map([
  ["./theme.css", theme],
  ["tailwindcss/theme.css", tailwindTheme],
  ["tw-animate-css", animations],
  ["shadcn/tailwind.css", shadcn],
])

/** Tailwind asks for each `@import` here, because a browser has no files. */
export async function loadStylesheet(id: string, base: string) {
  const content = stylesheets.get(id)
  if (content === undefined) throw new Error(`Unknown stylesheet: ${id}`)
  return { path: id, base, content }
}
