import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import { findClassProblem } from "./find-class-problem"

/**
 * Reads the classes of a rule from outside the app, and writes them with one space
 * between them. Or says, for people, what is wrong with the first bad one.
 */
export function readClassList(text: string): Result<string, string> {
  const classNames = text.match(/\S+/g) ?? []
  for (const className of classNames) {
    const problem = findClassProblem(className)
    if (problem !== null) return fail(problem)
  }
  return ok(classNames.join(" "))
}
