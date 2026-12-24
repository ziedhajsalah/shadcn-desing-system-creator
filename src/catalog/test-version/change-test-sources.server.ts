import badge from "./badge.tsx?raw"

/** Puts the files that the test version has of its own in place of the others. */
export function changeTestSources(
  sources: ReadonlyMap<string, string>
): ReadonlyMap<string, string> {
  const source = badge.replace(
    "@/catalog/live-rules",
    "class-variance-authority"
  )
  return new Map([...sources, ["badge", source]])
}
