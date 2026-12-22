import { __unstable__loadDesignSystem as loadDesignSystem } from "tailwindcss"
import { loadStylesheet } from "./stylesheets"

/**
 * Puts classes with the same modifiers together, and the groups in Tailwind's
 * order. Classes without a modifier come first, then for example `hover:`,
 * `focus-visible:`, `md:` and `dark:`.
 */
export type GroupByModifiers = (
  classNames: ReadonlyArray<string>
) => ReadonlyArray<ReadonlySet<string>>

/**
 * Tailwind has no stable function for this. Its Prettier plugin sorts classes
 * with the same unstable one.
 */
export async function loadModifierOrder(): Promise<GroupByModifiers> {
  designSystem ??= loadDesignSystem(`@import "./theme.css";`, {
    loadStylesheet,
  })
  const tailwind = await designSystem

  return (classNames) => {
    // Tailwind orders the modifiers it has seen, so parse all classes first.
    const parsed = classNames.map(
      (name) =>
        [name, tailwind.parseCandidate(name)[0]?.variants ?? []] as const
    )
    const order = tailwind.getVariantOrder()
    const groups = new Map<bigint, Set<string>>()

    for (const [name, modifiers] of parsed) {
      // As Tailwind does it: of several modifiers, the one that comes last in
      // the order counts most.
      const rank = modifiers.reduce(
        (sum, modifier) => sum | (1n << BigInt(order.get(modifier) ?? 0)),
        0n
      )
      const group = groups.get(rank)
      if (group) group.add(name)
      else groups.set(rank, new Set([name]))
    }
    return [...groups]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([, group]) => group)
  }
}

/** Loaded once, because no design changes which modifiers there are. */
let designSystem: ReturnType<typeof loadDesignSystem> | null = null
