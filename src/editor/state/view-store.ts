import { createStore } from "zustand/vanilla"
import type { StoreApi } from "zustand/vanilla"
import type { RuleId } from "@/domain/catalog"
import type { ColorScheme } from "@/preview/protocol"
import type { PreviewViewId } from "@/preview/views"

/** What the controls on the right are for. */
export type Selection =
  | { readonly kind: "theme"; readonly sectionId: string }
  | {
      readonly kind: "component"
      readonly componentId: string
      /** The part to edit. Left out, it is the first one. */
      readonly ruleId?: RuleId
    }

/** What the editor shows. Not part of the design, so undo leaves it alone. */
export interface EditorView {
  readonly selection: Selection
  /** For the preview. The editor itself has one look. */
  readonly colorScheme: ColorScheme
  readonly previewView: PreviewViewId
}

export type ViewStore = StoreApi<EditorView>

export function createViewStore(selection: Selection): ViewStore {
  return createStore<EditorView>()(() => ({
    selection,
    colorScheme: "light",
    previewView: "component",
  }))
}
