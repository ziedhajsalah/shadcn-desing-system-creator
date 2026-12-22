import { createContext, useContext } from "react"
import { useStore } from "zustand"
import type { DesignRepository } from "@/storage/design-repository"
import type { Autosave, SaveState } from "./autosave"

/** Where the design in the editor is saved. */
export interface Saving {
  /** The id of the design in the repository. */
  readonly designId: string
  readonly repository: DesignRepository
  readonly autosave: Autosave
}

const SavingContext = createContext<Saving | null>(null)

export const SavingProvider = SavingContext

export function useSaving(): Saving {
  const saving = useContext(SavingContext)
  if (!saving) throw new Error("This is not inside a SavingProvider.")
  return saving
}

export function useSaveState<T>(select: (state: SaveState) => T): T {
  return useStore(useSaving().autosave, select)
}
