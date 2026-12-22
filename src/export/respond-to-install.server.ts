import { compileLink } from "@/export/compile-link.server"
import { registryItemExporter } from "@/export/registry-item.server"

/**
 * Answers `npx shadcn add <origin>/r/<payload>`. The payload may end in
 * ".json", as the addresses of registry items often do.
 */
export async function respondToInstall(payload: string): Promise<Response> {
  const compiled = await compileLink(payload.replace(/\.json$/, ""))

  // Of all statuses, the CLI shows our message only for 401, 403, 404 and 410,
  // and it explains the others with advice that would mislead here.
  if (!compiled.ok) return Response.json(compiled.error, { status: 404 })

  return Response.json(await registryItemExporter.export(compiled.value))
}
