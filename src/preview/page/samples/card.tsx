import type { ComponentProps } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/catalog/2026-12/preview/card"
import { LabelledSample } from "./layout/labelled-sample"
import { SampleSection } from "./layout/sample-section"
import { showState } from "./layout/shown-state"

const SIZES = ["default", "sm"] as const satisfies ReadonlyArray<
  ComponentProps<typeof Card>["size"]
>

/** Card in both sizes. The text in each part is the part's name in the editor. */
export function CardSample() {
  return (
    <SampleSection title="Card">
      {SIZES.map((size) => (
        <LabelledSample
          key={size}
          label={`Size ${size}`}
          name={`card/${size}`}
          className="max-w-sm min-w-60 flex-1"
        >
          <Card size={size} {...showState(size === "sm" ? "small" : "default")}>
            <CardHeader>
              <CardTitle>Title</CardTitle>
              <CardDescription>Description</CardDescription>
            </CardHeader>
            <CardContent>Content</CardContent>
            <CardFooter>Footer</CardFooter>
          </Card>
        </LabelledSample>
      ))}
    </SampleSection>
  )
}
