import { compile } from "tailwindcss"
import { loadStylesheet } from "./stylesheets"

/**
 * Tailwind writes every class that a builder was ever given. Without a limit,
 * each step of a long drag would be slower than the one before.
 */
const MAX_OLD_CLASSES = 500

interface Builder {
  readonly theme: string
  readonly build: (classNames: Array<string>) => string
  /** Every class it was given. */
  readonly seen: Set<string>
}

let latest: Builder | null = null

/**
 * The CSS of the classes, in the order that Tailwind gives them in a project. It
 * can also have classes of earlier calls, which no element has any more.
 *
 * `theme` is CSS with the design's own theme values. The next edit is faster if
 * those stay the same, because Tailwind then only adds the new classes.
 */
export async function buildCss(
  theme: string,
  classNames: ReadonlySet<string>
): Promise<string> {
  const canGoOn = latest?.theme === theme && !isFull(latest, classNames)
  const builder = latest && canGoOn ? latest : await createBuilder(theme)
  latest = builder

  classNames.forEach((name) => builder.seen.add(name))
  return builder.build([...classNames])
}

/**
 * With "static", Tailwind writes all variables of its theme, not only those in use.
 * So an edit never adds one to `:root`, which would make the browser style the
 * whole page again.
 */
async function createBuilder(theme: string): Promise<Builder> {
  const source = `
    @import "./theme.css" theme(static);
    ${theme}
    @layer utilities {
      @tailwind utilities;
    }`
  const { build } = await compile(source, { loadStylesheet })
  return { theme, build, seen: new Set() }
}

function isFull({ seen }: Builder, classNames: ReadonlySet<string>): boolean {
  const old = [...seen].filter((name) => !classNames.has(name))
  return old.length > MAX_OLD_CLASSES
}
