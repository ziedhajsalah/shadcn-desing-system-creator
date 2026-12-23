import { Link } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { PageTitle } from "@/lib/page-title"
import { SavedDesignLinks } from "@/saved-designs/saved-design-links"
import { savedDesigns } from "@/saved-designs/saved-design-row"
import type { SavedDesign } from "@/saved-designs/saved-design-row"
import type { DesignRepository } from "@/storage/design-repository"
import { DeleteDialog } from "./delete-dialog"
import { DEFAULT_START } from "./new-design"
import type { OpenError } from "./open-design"

interface CannotOpenProps {
  readonly designId: string
  readonly repository: DesignRepository
  readonly error: OpenError
}

/** In place of the editor, when the design or link in the address cannot be opened. */
export function CannotOpen({ designId, repository, error }: CannotOpenProps) {
  const designs = useSavedDesigns(repository)
  const [isDeleting, setIsDeleting] = useState(false)
  const stored = designs.find(({ id }) => id === designId)
  const others = designs.filter((design) => design !== stored)
  const what =
    error.code === "broken-link"
      ? "This link"
      : stored
        ? `“${stored.name}”`
        : "This design"

  return (
    <main className="mx-auto grid max-w-lg grid-cols-1 gap-6 px-6 py-16 text-sm">
      <div className="grid gap-2">
        <PageTitle className="text-lg font-medium wrap-break-word">
          {what} cannot be opened
        </PageTitle>
        <p className="wrap-break-word">{error.message}</p>
        {error.code === "broken-link" && error.detail && (
          <p className="wrap-break-word text-muted-foreground">
            {error.detail}
          </p>
        )}
        {error.code === "not-found" && (
          <p>
            Did someone send you this address? Then ask for a link: the Share
            button in the editor makes one.
          </p>
        )}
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
            {stored ? "Your other designs" : "Your designs"}
          </h2>
          <SavedDesignLinks designs={others} />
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
