import { Link } from "@tanstack/react-router"
import { ArrowRightIcon } from "lucide-react"
import { useId } from "react"
import type { Catalog, CatalogStyle } from "@/domain/catalog"
import { listNames } from "@/lib/list-names"
import { startingFonts } from "./starting-fonts"
import { STYLE_DESCRIPTIONS } from "./style-descriptions"
import { StylePicture } from "./style-picture"

interface StyleCardProps {
  readonly style: CatalogStyle
  readonly catalog: Catalog
}

/** What a style looks like. All of it is one link, which starts a design. */
export function StyleCard({ style, catalog }: StyleCardProps) {
  const id = useId()
  const fonts = startingFonts(style, catalog).map(({ label }) => label)
  return (
    <div className="group relative grid gap-3">
      <StylePicture style={style} />
      <div className="grid gap-0.5">
        <h3 className="font-medium">
          <Link
            to="/editor"
            search={{ style: style.id }}
            aria-describedby={id}
            // The part after it covers the whole card.
            className="flex items-center justify-between gap-2 outline-none after:absolute after:-inset-1.5 after:rounded-2xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
          >
            <span>
              <span className="sr-only">Start with </span>
              {style.label}
            </span>
            <ArrowRightIcon
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
            />
          </Link>
        </h3>
        <div id={id} className="grid gap-1 text-muted-foreground">
          <p className="text-pretty">{STYLE_DESCRIPTIONS[style.id]}</p>
          <p className="text-xs">
            {listNames(fonts)} {fonts.length === 1 ? "font" : "fonts"}
          </p>
        </div>
      </div>
    </div>
  )
}
