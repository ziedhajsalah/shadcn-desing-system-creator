import type {
  IconLibraryId,
  RuleId,
  StateId,
  ThemeTokens,
} from "@/domain/catalog"
import type { ComponentCss } from "@/preview/preview-compiler"
import type { PreviewViewId } from "@/preview/views"

/** The messages between the editor and the preview page in its iframe. */

export type ColorScheme = "light" | "dark"

/** Each message replaces one thing the preview shows. */
export type EditorMessage =
  | { readonly type: "theme"; readonly tokens: ThemeTokens }
  | ({ readonly type: "components" } & ShownComponents)
  | { readonly type: "color-scheme"; readonly scheme: ColorScheme }
  | { readonly type: "view"; readonly view: PreviewViewId }
  | { readonly type: "selection"; readonly selection: PreviewSelection }

/** All of it changes at the same time, so that no frame shows a mix. */
export interface ShownComponents extends ComponentCss {
  /** Which copy of shadcn's files the components are from. */
  readonly catalogVersion: string
  /** Whose icons they have, and the example pages too. */
  readonly iconLibrary: IconLibraryId
}

/** What is being edited. */
export interface PreviewSelection {
  /** The component that the Component view shows. Null for all of them. */
  readonly componentId: string | null
  /** The page marks the elements with this rule for a moment. */
  readonly ruleId: RuleId | null
  /** Only the ones that show this state, if there are any. */
  readonly stateId: StateId
}

/** What someone clicked, as far as the rules are concerned. */
export interface ClickedElement {
  /**
   * The names of its rules, and of the elements around it, from the inside out.
   * Not every name is in the catalog.
   */
  readonly ruleNames: ReadonlyArray<ReadonlyArray<RuleId>>
  /** Null for an example that shows no state in particular. */
  readonly shownState: StateId | null
}

export type PreviewMessage =
  /** The page has loaded. It shows nothing until it gets every message above. */
  | { readonly type: "ready" }
  /** The font of a font variable with this value did not load. */
  | { readonly type: "font-failed"; readonly value: string }
  | { readonly type: "clicked"; readonly element: ClickedElement }
  /** Someone wants to go on in the editor, with the keyboard. */
  | { readonly type: "leave" }

export interface Connection<TMessage> {
  send: (message: TMessage) => void
  close: () => void
}

/** For the editor. `preview` is the window inside the iframe. */
export function connectToPreview(
  preview: Window,
  onMessage: (message: PreviewMessage) => void
): Connection<EditorMessage> {
  return connect(preview, { from: "preview", to: "editor" }, onMessage)
}

/** For the page inside the iframe. */
export function connectToEditor(
  onMessage: (message: EditorMessage) => void
): Connection<PreviewMessage> {
  return connect(window.parent, { from: "editor", to: "preview" }, onMessage)
}

type Side = "editor" | "preview"

/** Tells our messages from those of browser extensions and developer tools. */
interface Envelope<TMessage> {
  readonly designPreviewFrom: Side
  readonly message: TMessage
}

function connect<TIn, TOut>(
  other: Window,
  { from, to }: { from: Side; to: Side },
  onMessage: (message: TIn) => void
): Connection<TOut> {
  const { origin } = window.location

  function receive(event: MessageEvent<unknown>) {
    if (event.origin !== origin || event.source !== other) return
    if (isEnvelope<TIn>(event.data, from)) onMessage(event.data.message)
  }
  window.addEventListener("message", receive)

  return {
    send(message) {
      const envelope: Envelope<TOut> = { designPreviewFrom: to, message }
      other.postMessage(envelope, origin)
    },
    close() {
      window.removeEventListener("message", receive)
    },
  }
}

/**
 * The message itself is not checked. It can only come from this app's own code,
 * where the types above already apply.
 */
function isEnvelope<TMessage>(
  data: unknown,
  from: Side
): data is Envelope<TMessage> {
  return (
    typeof data === "object" &&
    data !== null &&
    "designPreviewFrom" in data &&
    data.designPreviewFrom === from
  )
}
