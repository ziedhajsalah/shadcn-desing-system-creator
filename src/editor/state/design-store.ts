import { createStore } from "zustand/vanilla"
import type { StoreApi } from "zustand/vanilla"
import type { Catalog } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { dropUnchanged } from "@/domain/drop-unchanged"
import type { DesignChange } from "@/domain/edit-design"
import { canonicalJson } from "@/domain/link/canonical-json"
import type { FindCatalog } from "@/domain/parse-design"
import { addStep, redoStep, startHistory, undoStep } from "./design-history"
import type { DesignHistory } from "./design-history"

/**
 * Edits that belong together, such as those of one drag. Pass it to each of
 * them, and they are one step for undo until `end`.
 */
export interface EditGroup {
  readonly end: () => void
}

/**
 * The design that is being edited. Every change goes through here, so every
 * change can be undone.
 */
export interface DesignStore extends Pick<
  StoreApi<DesignHistory>,
  "getState" | "getInitialState"
> {
  /** The shadcn files that the design is built on. An upgrade changes them. */
  readonly catalogOf: (design: DesignSystem) => Catalog
  /** Calls the listener after each change of the design, also for undo. */
  readonly subscribe: StoreApi<DesignHistory>["subscribe"]
  /** One step for undo, unless it continues a group. */
  readonly edit: (change: DesignChange, group?: EditGroup) => void
  readonly createGroup: () => EditGroup
  readonly undo: () => void
  readonly redo: () => void
}

/** Throws if there is no catalog for the design. */
export function createDesignStore(
  design: DesignSystem,
  findCatalog: FindCatalog
): DesignStore {
  function catalogOf({ catalogVersion }: DesignSystem): Catalog {
    const catalog = findCatalog(catalogVersion)
    if (!catalog) throw new Error(`No catalog ${catalogVersion}.`)
    return catalog
  }
  catalogOf(design)

  const { getState, getInitialState, setState, subscribe } =
    createStore<DesignHistory>()(() => startHistory(design))

  /** The group that the latest edit belongs to, if it can still go on. */
  let open: { group: EditGroup; before: DesignHistory } | null = null

  return {
    catalogOf,
    getState,
    getInitialState,
    subscribe,

    edit(change, group) {
      const current = getState()
      const before = open && open.group === group ? open.before : current
      open = group ? { group, before } : null

      const changed = change(current.design)
      const next = dropUnchanged(changed, catalogOf(changed))
      if (isSameDesign(next, current.design)) return
      // A drag that ends where it began is not a step.
      const isBack = isSameDesign(next, before.design)
      setState(isBack ? before : addStep(before, next), true)
    },

    createGroup() {
      const group: EditGroup = {
        end() {
          if (open?.group === group) open = null
        },
      }
      return group
    },

    undo() {
      open = null
      setState(undoStep, true)
    },

    redo() {
      open = null
      setState(redoStep, true)
    },
  }
}

function isSameDesign(a: DesignSystem, b: DesignSystem): boolean {
  return canonicalJson(a) === canonicalJson(b)
}
