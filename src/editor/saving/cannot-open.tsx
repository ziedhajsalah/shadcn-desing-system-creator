import { Link } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import type { DesignRepository } from "@/storage/design-repository"
import { DeleteDialog } from "./delete-dialog"
import { DEFAULT_START } from "./new-design"
import { SavedDesignRow, savedDesigns } from "./saved-design-row"
import type { SavedDesign } from "./saved-design-row"

interface CannotOpenProps {
  readonly designId: string
  readonly repository: DesignRepository
  /** Why, for people. */
  readonly message: string
}

/** In place of the editor, when the design in the address cannot be opened. */
export function CannotOpen({ designId, repository, message }: CannotOpenProps) {
  const designs = useSavedDesigns(repository)
  const [isDeleting, setIsDeleting] = useState(false)
  const stored = designs.find(({ id }) => id === designId)
  const others = designs.filter((design) => design !== stored)

  return (
    <main className="mx-auto grid max-w-lg grid-cols-1 gap-6 px-6 py-16 text-sm">
      <div className="grid gap-2">
        <h1 className="text-lg font-medium wrap-break-word">
          {stored
            ? `“${stored.name}” cannot be opened`
            : "This design cannot be opened"}
        </h1>
        <p className="wrap-break-word">{message}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link
          to="/editor"
          search={DEFAULT_START}
          className={buttonVariants({ size: "sm" })}
        >
          New design
        </Link>
        {stored && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setIsDeleting(true)}
          >
            Delete this design…
          </Button>
        )}
      </div>
      {others.length > 0 && (
        <section
          aria-labelledby="other-designs"
          className="grid grid-cols-1 gap-2"
        >
          <h2 id="other-designs" className="font-medium">
            Your other designs
          </h2>
          <ul className="rounded-lg border p-1">
            {others.map((design) => (
              <li key={design.id}>
                <Link
                  to="/editor"
                  search={{ design: design.id }}
                  className="flex items-center gap-1.5 rounded-md px-1.5 py-1.5 outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <SavedDesignRow design={design} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <DeleteDialog
        repository={repository}
        designId={designId}
        name={stored?.name ?? ""}
        isOpen={isDeleting}
        onClose={() => setIsDeleting(false)}
      />
    </main>
  )
}

/** Empty until they are read, and also if that fails. */
function useSavedDesigns(
  repository: DesignRepository
): ReadonlyArray<SavedDesign> {
  const [designs, setDesigns] = useState<ReadonlyArray<SavedDesign>>([])
  useEffect(() => {
    void repository.list().then((saved) => {
      if (saved.ok) setDesigns(savedDesigns(saved.value))
    })
  }, [repository])
  return designs
}
