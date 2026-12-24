import type {
  CatalogComponent,
  CatalogPart,
  RuleId,
  StateId,
} from "../../src/domain/catalog.ts"
import { fingerprint } from "./fingerprint.ts"

/**
 * The components the editor offers, and the states each can be in. States come
 * from how a component behaves, not from its style: an input can be hovered
 * even though Nova gives that no look.
 */
const STATES: Readonly<Record<string, ReadonlyArray<StateId>>> = {
  button: ["default", "hover", "focus", "disabled", "invalid", "open"],
  input: ["default", "hover", "focus", "disabled", "invalid"],
  card: ["default", "small"],
  badge: ["default", "hover", "focus", "invalid"],
  select: [
    "default",
    "hover",
    "focus",
    "disabled",
    "invalid",
    "open",
    "selected",
  ],
  // Its close button can be hovered and have the focus.
  dialog: ["default", "hover", "focus", "open"],
  tabs: ["default", "hover", "focus", "disabled", "selected"],
  checkbox: ["default", "hover", "focus", "disabled", "invalid", "selected"],
}

export const COMPONENT_IDS: ReadonlyArray<string> = Object.keys(STATES)

/** Labels that the rule's name alone would not make clear. */
const LABELS: Readonly<Partial<Record<RuleId, string>>> = {
  // Slide-in animations for a popup placed on an inline (start or end) side.
  "cn-select-content-logical": "Content on inline sides",
}

export function describeComponent(
  id: string,
  ruleIds: Iterable<RuleId>,
  source: string
): CatalogComponent {
  const states = STATES[id]
  if (!states) throw new Error(`No states are listed for ${id}`)
  return {
    id,
    label: toLabel(id),
    parts: Array.from(ruleIds, (ruleId) => describePart(id, ruleId)),
    states,
    fingerprint: fingerprint(`${id}.tsx`, source),
  }
}

/** Reads the kind and label from the name, as in cn-<component>-size-<name>. */
function describePart(componentId: string, ruleId: RuleId): CatalogPart {
  const root = `cn-${componentId}`
  if (ruleId === root) return { ruleId, label: "Base", kind: "base" }
  if (!ruleId.startsWith(`${root}-`)) {
    throw new Error(`${ruleId} does not belong to ${componentId}`)
  }
  const name = ruleId.slice(root.length + 1)
  const kind = /(?:^|-)(variant|size)-/.exec(name)?.[1]
  return {
    ruleId,
    label: LABELS[ruleId] ?? toLabel(name),
    kind: kind === "variant" || kind === "size" ? kind : "part",
  }
}

function toLabel(name: string): string {
  const words = name.replaceAll("-", " ")
  return words.charAt(0).toUpperCase() + words.slice(1)
}
