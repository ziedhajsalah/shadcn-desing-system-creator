import type { ComponentProps } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/catalog/2026-12/preview/card"
import { SampleSection } from "./layout/sample-section"

const SIZES = ["default", "sm"] as const satisfies ReadonlyArray<
  ComponentProps<typeof Card>["size"]
>

/** Card in both sizes. The text in each part is the part's name in the editor. */
export function CardSample() {
  return (
    <SampleSection title="Card">
      {SIZES.map((size) => (
        <div key={size} className="max-w-sm min-w-60 flex-1">
          <p className="pb-2 text-xs text-muted-foreground">Size {size}</p>
          <div data-sample={`card/${size}`}>
            <Card size={size}>
              <CardHeader>
                <CardTitle>Title</CardTitle>
                <CardDescription>Description</CardDescription>
              </CardHeader>
              <CardContent>Content</CardContent>
              <CardFooter>Footer</CardFooter>
            </Card>
          </div>
        </div>
      ))}
    </SampleSection>
  )
}
