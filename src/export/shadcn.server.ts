/**
 * The only module of the app that uses the shadcn package. Its compiler can change
 * without notice, so the version is pinned and the tests here compare its results.
 */
import { transformStyle } from "shadcn/utils"
import type { RuleId } from "@/domain/catalog"

/** What shadcn's CLI expects at the address given to `shadcn add`. */
export type { RegistryItem } from "shadcn/schema"

/**
 * Replaces the `cn-*` names in a component's source with the classes of their
 * rules. Names without a rule are removed, except the few that shadcn's CLI
 * replaces during install, such as `cn-font-heading`.
 */
export function applyRules(
  source: string,
  rules: Readonly<Record<RuleId, string>>
): Promise<string> {
  return transformStyle(source, { styleMap: rules })
}
