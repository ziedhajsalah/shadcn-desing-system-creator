import postcss from "postcss"
import type { ChildNode, Rule } from "postcss"
import type { RuleId } from "../../src/domain/catalog.ts"

/**
 * Reads the class list of every rule in one of shadcn's style files.
 *
 * shadcn's own `createStyleMap` ignores whatever it does not understand. This
 * reader refuses it, so that a change in the format cannot lose styles.
 */
export function parseStyleRules(
  css: string,
  styleId: string
): Map<RuleId, string> {
  const root = postcss.parse(css, { from: `style-${styleId}.css` })
  const [style, ...others] = root.nodes.filter(isNotComment)
  if (
    style?.type !== "rule" ||
    style.selector !== `.style-${styleId}` ||
    others.length > 0
  ) {
    throw root.error(`Expected a single .style-${styleId} rule`)
  }

  const rules = new Map<RuleId, string>()
  for (const node of style.nodes.filter(isNotComment)) {
    if (node.type !== "rule") throw node.error("Expected a cn-* rule")
    const id = readRuleId(node)
    if (rules.has(id)) throw node.error(`${id} has two rules`)
    rules.set(id, readClasses(node))
  }
  return rules
}

function readRuleId(rule: Rule): RuleId {
  const id = rule.selector.slice(1)
  if (!rule.selector.startsWith(".") || !isRuleId(id)) {
    throw rule.error("Expected a selector with one cn-* class and nothing else")
  }
  return id
}

function isRuleId(name: string): name is RuleId {
  return /^cn-[\w-]+$/.test(name)
}

function readClasses(rule: Rule): string {
  return rule.nodes
    .filter(isNotComment)
    .map((node) => {
      if (node.type !== "atrule" || node.name !== "apply") {
        throw node.error("Expected nothing but @apply in a cn-* rule")
      }
      return node.params.trim().replace(/\s+/g, " ")
    })
    .join(" ")
}

function isNotComment(node: ChildNode): boolean {
  return node.type !== "comment"
}
