import type { DesignSystem } from "@/domain/design-schema"

/** A design, with the versions that undo and redo go to. */
export interface DesignHistory {
  readonly design: DesignSystem
  /** Oldest first. */
  readonly past: ReadonlyArray<DesignSystem>
  /** The next one to redo first. */
  readonly future: ReadonlyArray<DesignSystem>
}

/**
 * More than anyone undoes by hand, and still small: a design with everything
 * edited is under 20 KB, so this is at most 2 MB.
 */
export const HISTORY_LIMIT = 100

export function startHistory(design: DesignSystem): DesignHistory {
  return { design, past: [], future: [] }
}

/** Adds a step. What was undone before it can no longer be redone. */
export function addStep(
  { past, design }: DesignHistory,
  next: DesignSystem
): DesignHistory {
  return {
    design: next,
    past: [...past, design].slice(-HISTORY_LIMIT),
    future: [],
  }
}

export function undoStep(history: DesignHistory): DesignHistory {
  const { past, design, future } = history
  const previous = past.at(-1)
  if (!previous) return history
  return {
    design: previous,
    past: past.slice(0, -1),
    future: [design, ...future],
  }
}

export function redoStep(history: DesignHistory): DesignHistory {
  const { past, design, future } = history
  const [next, ...later] = future
  if (!next) return history
  return { design: next, past: [...past, design], future: later }
}
