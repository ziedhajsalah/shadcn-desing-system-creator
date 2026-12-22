/**
 * The components' source text, for building an install. Server only: the
 * browser needs none of it, and the build fails if browser code imports this.
 */
const files = import.meta.glob<string>("./*/sources/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
})

/**
 * Each component's source by component id, in the form shadcn's
 * `transformStyle` and CLI expect. Undefined if there is no such version.
 */
export function getComponentSources(
  version: string
): ReadonlyMap<string, string> | undefined {
  const folder = `./${version}/sources/`
  const sources = Object.entries(files)
    .filter(([path]) => path.startsWith(folder))
    .map(([path, text]) => [path.slice(folder.length, -4), text] as const)
  return sources.length > 0 ? new Map(sources) : undefined
}
