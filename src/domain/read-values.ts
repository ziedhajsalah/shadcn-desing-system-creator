import type { Catalog, RuleId } from "@/domain/catalog"
import { readClassList } from "@/domain/classes/read-class-list"
import { quote } from "@/domain/design-error"
import type { DesignError } from "@/domain/design-error"
import { readDesignName } from "@/domain/design-name"
import type { DesignSystem } from "@/domain/design-schema"
import { findPart, nameOf } from "@/domain/find-part"
import { readColorToken, readSharedToken } from "@/domain/read-token"
import type { ReadToken } from "@/domain/read-token"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import { startingStyle } from "@/domain/starting-style"

/**
 * Reads every text of a design from outside the app, and writes it the way this
 * app does. After this, all of it is safe to write into someone's project.
 *
 * The design must name only variables and rules that its catalog has.
 */
export function readValues(
  design: DesignSystem,
  catalog: Catalog
): Result<DesignSystem, DesignError> {
  const name = readDesignName(design.name)
  if (!name.ok) {
    return fail(
      invalid(`The name ${quote(design.name)} cannot be used. ${name.error}`)
    )
  }

  const start = startingStyle(design, catalog).tokens
  const { tokens } = design
  const shared = readTokens("shared", tokens.shared, start.shared, {
    catalog,
    readerFor: readSharedToken,
  })
  if (!shared.ok) return shared
  const readers = { catalog, readerFor: () => readColorToken }
  const light = readTokens("light", tokens.light, start.light, readers)
  if (!light.ok) return light
  const dark = readTokens("dark", tokens.dark, start.dark, readers)
  if (!dark.ok) return dark

  const rules = readEach<RuleId>(design.rules, (ruleId, text) => {
    const classes = readClassList(text)
    if (classes.ok) return classes
    const found = findPart(catalog, ruleId)
    const part = found ? nameOf(found) : quote(ruleId)
    return fail(invalid(`${part}: ${classes.error}`))
  })
  if (!rules.ok) return rules

  return ok({
    ...design,
    name: name.value,
    tokens: { shared: shared.value, light: light.value, dark: dark.value },
    rules: rules.value,
  })
}

type Texts<TId extends string> = Readonly<Partial<Record<TId, string>>>

interface TokenReaders<TId extends string> {
  readonly catalog: Catalog
  readonly readerFor: (id: TId) => ReadToken
}

function readTokens<TId extends string>(
  group: string,
  texts: Texts<TId>,
  startTexts: Readonly<Record<TId, string>>,
  { catalog, readerFor }: TokenReaders<TId>
): Result<Texts<TId>, DesignError> {
  return readEach<TId>(texts, (id, text) => {
    const startText = startTexts[id]
    // Our own files can have a value that nobody can choose, such as the system
    // fonts for code.
    if (text === startText) return ok(text)

    const value = readerFor(id)(text, startText, catalog)
    if (value.ok) return value
    return fail(
      invalid(
        `The ${group} theme variable ${quote(id)} cannot be ${quote(text)}. ${value.error}`
      )
    )
  })
}

/** Stops at the first text that cannot be read. */
function readEach<TId extends string>(
  texts: Texts<TId>,
  read: (id: TId, text: string) => Result<string, DesignError>
): Result<Texts<TId>, DesignError> {
  const values: Partial<Record<TId, string>> = {}
  for (const id in texts) {
    const text = texts[id]
    if (text === undefined) continue
    const value = read(id, text)
    if (!value.ok) return value
    values[id] = value.value
  }
  return ok(values)
}

function invalid(message: string): DesignError {
  return { code: "invalid-value", message }
}
