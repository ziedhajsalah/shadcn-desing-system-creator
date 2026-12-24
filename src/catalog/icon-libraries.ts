import type { IconLibraryId } from "@/domain/catalog"

export interface IconLibrary {
  readonly label: string
  /** What npm calls it. */
  readonly packages: ReadonlyArray<string>
}

/** The icons themselves are in `icons/`, because most pages do not need those. */
export const iconLibraries: Readonly<Record<IconLibraryId, IconLibrary>> = {
  lucide: { label: "Lucide", packages: ["lucide-react"] },
  hugeicons: {
    label: "Hugeicons",
    packages: ["@hugeicons/react", "@hugeicons/core-free-icons"],
  },
  phosphor: { label: "Phosphor", packages: ["@phosphor-icons/react"] },
}
