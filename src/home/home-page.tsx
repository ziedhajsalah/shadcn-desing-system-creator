import { useLocation } from "@tanstack/react-router"
import type { Catalog } from "@/domain/catalog"
import { APP_NAME } from "@/lib/app-name"
import { STARTING_STYLES_ID } from "@/lib/choose-style-link"
import { PageTitle } from "@/lib/page-title"
import type { DesignRepository } from "@/storage/design-repository"
import { StartingStyles } from "./starting-styles"
import { WhatYouCanDo } from "./what-you-can-do"
import { YourDesigns } from "./your-designs"
import type { SavedList } from "./use-saved-list"

interface HomePageProps {
  readonly catalog: Catalog
  readonly repository: DesignRepository
  /** Null on the server, which cannot know the designs of a browser. */
  readonly saved: SavedList | null
  readonly countDesignsScript: string
}

export function HomePage({
  catalog,
  repository,
  saved,
  countDesignsScript,
}: HomePageProps) {
  const isChoosingStyle = useLocation({
    select: ({ hash }) => hash === STARTING_STYLES_ID,
  })
  return (
    <main className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-10 text-sm sm:px-8 sm:py-16">
      <header className="grid gap-3">
        <PageTitle
          isArrival={!isChoosingStyle}
          className="w-fit text-2xl font-semibold tracking-tight text-balance"
        >
          {APP_NAME}
        </PageTitle>
        <p className="max-w-xl text-base text-pretty text-muted-foreground">
          Make your own version of shadcn/ui, and see every change live. Then
          add it to your project with one command, or download it as files.
        </p>
      </header>
      <YourDesigns
        repository={repository}
        firstAnswer={saved}
        countDesignsScript={countDesignsScript}
      />
      <StartingStyles
        catalog={catalog}
        repository={repository}
        isArrival={isChoosingStyle}
      />
      <WhatYouCanDo />
    </main>
  )
}
