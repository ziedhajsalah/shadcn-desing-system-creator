import { createContext, useContext, useState } from "react"
import type { ReactNode } from "react"
import { useStore } from "zustand"
import type { DesignSystem } from "@/domain/design-schema"
import type { DesignStore } from "./design-store"
import { createViewStore } from "./view-store"
import type { EditorView, Selection, ViewStore } from "./view-store"

interface EditorStores {
  readonly designStore: DesignStore
  readonly viewStore: ViewStore
}

const EditorContext = createContext<EditorStores | null>(null)

interface EditorProviderProps {
  readonly designStore: DesignStore
  /** What is selected when the editor opens. */
  readonly initialSelection: Selection
  readonly children: ReactNode
}

export function EditorProvider({
  designStore,
  initialSelection,
  children,
}: EditorProviderProps) {
  const [viewStore] = useState(() => createViewStore(initialSelection))
  const [stores] = useState({ designStore, viewStore })
  return <EditorContext value={stores}>{children}</EditorContext>
}

function useStores(): EditorStores {
  const stores = useContext(EditorContext)
  if (!stores) throw new Error("This is not inside an EditorProvider.")
  return stores
}

/** To change the design. To read it, use `useDesign`. */
export function useDesignStore(): DesignStore {
  return useStores().designStore
}

/**
 * Something about the design. The component renders again only when the result
 * changes, so select as little as possible and never a new object.
 */
export function useDesign<T>(select: (design: DesignSystem) => T): T {
  return useStore(useDesignStore(), ({ design }) => select(design))
}

/** To change what the editor shows. To read it, use `useView`. */
export function useViewStore(): ViewStore {
  return useStores().viewStore
}

export function useView<T>(select: (view: EditorView) => T): T {
  return useStore(useViewStore(), select)
}
