import type { FontSelection } from "@/domain/theme-fonts"
import { compileLink } from "@/export/compile-link.server"
import { createRegistryItemExporter } from "@/export/registry-item.server"

interface InstallOptions {
  /** This app's address, as the CLI reached it. It gets the fonts there too. */
  readonly origin: string
  readonly fonts: FontSelection
}

/**
 * Answers `npx shadcn add <origin>/r/<payload>`. The payload may end in
 * ".json", as the addresses of registry items often do.
 */
export async function respondToInstall(
  payload: string,
  { origin, fonts }: InstallOptions
): Promise<Response> {
  const compiled = await compileLink(payload.replace(/\.json$/, ""), fonts)

  // Of all statuses, the CLI shows our message only for 401, 403, 404 and 410,
  // and it explains the others with advice that would mislead here.
  if (!compiled.ok) return Response.json(compiled.error, { status: 404 })

  const exporter = createRegistryItemExporter(origin)
  return Response.json(await exporter.export(compiled.value))
}
