/**
 * The classes that do not depend on the design: those that the components keep in
 * their own source, and those that the pages use. Tailwind normally finds them in
 * the files itself, but the compiler runs in a browser, which has none.
 */
export const staticClasses: ReadonlySet<string> = new Set(
  Object.values(
    import.meta.glob<string>(
      [
        "../../catalog/*/preview/*.tsx",
        "../page/**/*.tsx",
        "!../page/**/*.test.tsx",
      ],
      { query: "?raw", import: "default", eager: true }
    )
  ).flatMap(findWords)
)

/**
 * The words in every string of a file. Those that are not classes do no harm:
 * Tailwind skips them.
 */
function findWords(source: string): Array<string> {
  return [...source.matchAll(/"([^"\n]*)"|`([^`]*)`/g)]
    .flatMap(([, quoted, template]) => (quoted ?? template ?? "").split(/\s+/))
    .filter((word) => word !== "")
}
