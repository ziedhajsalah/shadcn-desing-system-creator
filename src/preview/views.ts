/** What the preview can show, in the order of the editor's switch. */
export const PREVIEW_VIEWS = [
  { id: "component", label: "Component", isExample: false },
  { id: "dashboard", label: "Dashboard", isExample: true },
  { id: "settings", label: "Settings form", isExample: true },
  { id: "sign-in", label: "Sign-in page", isExample: true },
] as const

export type PreviewViewId = (typeof PREVIEW_VIEWS)[number]["id"]
