import { createFileRoute, redirect, useRouter } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { DesignEditor } from "@/editor/design-editor"
import { DEFAULT_START } from "@/editor/saving/new-design"
import type { DesignStart } from "@/editor/saving/new-design"
import { findLastEdited } from "@/editor/saving/open-design"
import { createPreviewCompiler } from "@/preview/compiler/create-preview-compiler"
import { startCompileWorker } from "@/preview/compiler/start-compile-worker"
import { createId } from "@/storage/create-id"
import { designRepository } from "./-design-repository"

interface EditorSearch {
  /** The id of the design that is open. */
  readonly design?: string
  /** The style that this design starts from, if it is not stored yet. */
  readonly style?: string
}

/**
 * - `/editor?design=<id>` opens a design.
 * - `/editor?style=<style>` starts a new one, and `/editor#<payload>` one from a
 *   link. They get an id at once, so that the address stays right when the page
 *   reloads: before the first edit it starts the same design again, and after it
 *   the stored one opens.
 * - `/editor` opens the design that was edited last, or a new one.
 */
export const Route = createFileRoute("/editor")({
  ssr: false,
  validateSearch: ({
    design,
    style,
  }: Record<string, unknown>): EditorSearch => ({
    design: toText(design),
    style: toText(style),
  }),
  beforeLoad: async ({ search: { design, style }, location: { hash } }) => {
    if (design !== undefined) return

    const isNew = style !== undefined || payloadIn(hash) !== null
    const last = isNew ? null : await findLastEdited(designRepository)
    const search = last
      ? { design: last }
      : { design: createId(), ...(isNew ? { style } : DEFAULT_START) }
    throw redirect({ to: "/editor", search, hash, replace: true })
  },
  component: EditorPage,
})

/** The only place that knows which compiler the editor uses. */
function EditorPage() {
  const router = useRouter()
  const [compiler] = useState(() => createPreviewCompiler(startCompileWorker))
  useEffect(() => compiler.dispose, [compiler])
  const id = Route.useSearch({ select: ({ design }) => design })

  // The redirect above has not finished.
  if (id === undefined) return null
  return (
    <DesignEditor
      key={id}
      designId={id}
      start={startIn(router.state.location)}
      repository={designRepository}
      compiler={compiler}
    />
  )
}

function startIn({
  search: { style },
  hash,
}: {
  readonly search: EditorSearch
  readonly hash: string
}): DesignStart | null {
  const payload = payloadIn(hash)
  if (payload !== null) return { payload }
  return style === undefined ? null : { style }
}

/**
 * The design in a link, for the browser tests. This only works on the dev
 * server. Until M3-02 checks what a link contains, nobody may be sent a link to a
 * design they have not seen.
 */
function payloadIn(hash: string): string | null {
  return import.meta.env.DEV && hash !== "" ? hash : null
}

/** The router reads some texts in an address as numbers. Empty is the same as none. */
function toText(value: unknown): string | undefined {
  return value === undefined || value === "" ? undefined : String(value)
}
