import type * as z from "zod/mini"
import { quote } from "@/domain/design-error"
import type { DesignError } from "@/domain/design-error"
import { SCHEMA_VERSION } from "@/domain/design-schema"

type Path = ReadonlyArray<PropertyKey>

/** Turns what Zod found into one error for people: the most useful one. */
export function describeShapeError(
  issues: ReadonlyArray<z.core.$ZodIssue>
): DesignError {
  // Another format explains every other issue, so it goes first.
  const issue =
    issues.find(({ path }) => path[0] === "schemaVersion") ?? issues[0]

  if (issue?.path[0] === "schemaVersion") {
    return {
      code: "unsupported-schema-version",
      message: `This design is not in a format this app can read. It reads format ${SCHEMA_VERSION}.`,
    }
  }
  if (issue?.code === "unrecognized_keys") {
    return unknownKey(issue.path, issue.keys[0])
  }
  if (issue?.code === "invalid_key") {
    return unknownKey(issue.path.slice(0, -1), issue.path.at(-1))
  }
  if (!issue || issue.path.length === 0) {
    return { code: "invalid-shape", message: "This is not a design." }
  }
  return {
    code: "invalid-shape",
    message: `${quote(issue.path.join("."))} is missing or has the wrong type.`,
  }
}

function unknownKey(parent: Path, key: PropertyKey = ""): DesignError {
  const [section, mode] = parent
  const name = String(key)
  if (section === "rules") return unknownRule(name)
  if (section === "tokens" && mode !== undefined) {
    return {
      code: "unknown-variable",
      message: `Unknown ${String(mode)} theme variable ${quote(name)}.`,
    }
  }
  return { code: "unknown-field", message: `Unknown field ${quote(name)}.` }
}

export function unknownRule(id: string): DesignError {
  return { code: "unknown-rule", message: `Unknown style rule ${quote(id)}.` }
}
