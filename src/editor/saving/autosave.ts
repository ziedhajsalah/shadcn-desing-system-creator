import { createStore } from "zustand/vanilla"
import type { StoreApi } from "zustand/vanilla"
import type { DesignStore } from "@/editor/state/design-store"
import type {
  DesignRepository,
  Revision,
  StorageError,
  StoredDesign,
} from "@/storage/design-repository"

export interface SaveState {
  /** False for a new design that nobody has edited yet. */
  readonly isStored: boolean
  /** Whether closing the page now would lose something. */
  readonly hasUnsavedEdits: boolean
  /** Why edits are not saved. It goes away with the next save that works. */
  readonly problem: StorageError | null
}

/** Saves a design while it is edited. */
export interface Autosave extends Pick<
  StoreApi<SaveState>,
  "getState" | "getInitialState" | "subscribe"
> {
  /** Returns a function that stops it, and saves what is left. */
  readonly start: () => () => void
  /**
   * Does not wait for the usual moment. Call it when the page may close: the
   * design is on its way to the repository when this returns.
   */
  readonly saveNow: () => Promise<void>
  /**
   * Goes on with the stored version, which can be a newer one from another tab.
   * This is a step in the history, so undo brings back the version from here.
   */
  readonly takeStored: () => Promise<void>
  /** Does the same, unless there are edits here that are not saved. */
  readonly catchUp: () => Promise<void>
}

/**
 * In milliseconds, from the first edit that is not saved. An edit that is still
 * going on, such as a drag, is saved once in every such period.
 */
export const SAVE_DELAY = 500

interface AutosaveOptions {
  readonly repository: DesignRepository
  readonly id: string
  readonly designStore: DesignStore
  /** The stored version that the store started with. Null for a new design. */
  readonly revision: Revision | null
  /** What is already known to be wrong with the storage. */
  readonly problem?: StorageError | null
}

export function createAutosave({
  repository,
  id,
  designStore,
  revision: firstRevision,
  problem = null,
}: AutosaveOptions): Autosave {
  const { getState, getInitialState, setState, subscribe } =
    createStore<SaveState>()(() => ({
      isStored: firstRevision !== null,
      hasUnsavedEdits: false,
      problem,
    }))

  let revision = firstRevision
  let saved = designStore.getState().design
  let timer: ReturnType<typeof setTimeout> | undefined
  let saving: Promise<void> | null = null

  /** The history keeps the same object, so an undo can also end this. */
  const hasUnsavedEdits = () => designStore.getState().design !== saved

  function onEdit() {
    setState({ hasUnsavedEdits: hasUnsavedEdits() })
    timer ??= setTimeout(() => void saveNow(), SAVE_DELAY)
  }

  function saveNow(): Promise<void> {
    clearTimeout(timer)
    timer = undefined
    // One at a time, because each save needs the revision of the one before.
    saving ??= save().finally(() => {
      saving = null
    })
    return saving
  }

  async function save() {
    while (hasUnsavedEdits()) {
      const { design } = designStore.getState()
      const result = await repository.save(id, design, revision)
      if (!result.ok) {
        setState({ problem: result.error })
        return
      }
      markSaved(design, result.value)
    }
    // After an undo, there can be nothing left that failed to save.
    if (revision !== null) setState({ problem: null })
  }

  function markSaved(design: typeof saved, newRevision: Revision) {
    saved = design
    revision = newRevision
    setState({
      isStored: true,
      hasUnsavedEdits: hasUnsavedEdits(),
      problem: null,
    })
  }

  function take(stored: StoredDesign) {
    if (stored.revision === revision) return
    designStore.edit(() => stored.design)
    markSaved(designStore.getState().design, stored.revision)
  }

  return {
    getState,
    getInitialState,
    subscribe,
    saveNow,

    start() {
      const stop = designStore.subscribe(onEdit)
      return () => {
        stop()
        void saveNow()
      }
    },

    async takeStored() {
      const stored = await repository.load(id)
      if (stored.ok) take(stored.value)
      else setState({ problem: stored.error })
    },

    async catchUp() {
      const revisionBefore = revision
      const stored = await repository.load(id)
      // If this fails, nothing is lost yet. The next save will tell.
      if (!stored.ok) return
      // Edits made or saved in the meantime are newer than this answer.
      if (saving || hasUnsavedEdits() || revision !== revisionBefore) return
      take(stored.value)
    },
  }
}
