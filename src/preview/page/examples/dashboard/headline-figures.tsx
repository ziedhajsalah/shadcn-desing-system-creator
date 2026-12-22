import type { ComponentProps } from "react"
import { Badge } from "@/catalog/2026-12/preview/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/catalog/2026-12/preview/card"

interface Figure {
  readonly label: string
  readonly value: string
  readonly change: string
  readonly variant: ComponentProps<typeof Badge>["variant"]
}

const FIGURES: ReadonlyArray<Figure> = [
  { label: "Sales", value: "£12,360", change: "+8.2%", variant: "secondary" },
  { label: "Orders", value: "315", change: "+4.1%", variant: "secondary" },
  { label: "Average order", value: "£39.24", change: "0%", variant: "outline" },
  { label: "Returns", value: "9", change: "+3", variant: "destructive" },
]

export function HeadlineFigures() {
  return (
    <section aria-label="This week in figures">
      <ul className="grid grid-cols-2 gap-4 @3xl:grid-cols-4">
        {FIGURES.map(({ label, value, change, variant }) => (
          <li key={label}>
            <Card size="sm">
              <CardHeader>
                <CardDescription>{label}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-heading text-2xl font-semibold tracking-tight">
                  {value}
                </span>
                <Badge variant={variant}>
                  {change}
                  <span className="sr-only">compared with last week</span>
                </Badge>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}
