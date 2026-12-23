import type { ComponentProps, ReactNode } from "react"
import { Button } from "@/catalog/2026-12/preview/button"
import {
  Card,
  CardAction,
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

/** Hills under a sun. In the file itself, so that it needs no other website. */
const IMAGE = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice"><path fill="#d4d4d8" d="M0 0h320v120H0z"/><circle cx="236" cy="38" r="16" fill="#fafafa"/><path fill="#a1a1aa" d="M0 96 84 44l68 44 58-30 110 50v12H0z"/><path fill="#71717a" d="m0 112 60-22 90 20 80-26 90 28v8H0z"/></svg>`
)}`

/**
 * Card in both sizes, and with what its rules have classes for. The text in each
 * part is the part's name in the editor.
 */
export function CardSample() {
  return (
    <SampleSection title="Card">
      {/* As many columns as fit, so that all cards are equally wide. */}
      <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(min(15rem,100%),1fr))] items-start gap-x-12 gap-y-8">
        {SIZES.map((size) => (
          <CardExample key={size} label={`Size ${size}`} name={size}>
            <Card
              size={size}
              {...showState(size === "sm" ? "small" : "default")}
            >
              <CardHeader>
                <CardTitle>Title</CardTitle>
                <CardDescription>Description</CardDescription>
              </CardHeader>
              <CardContent>Content</CardContent>
              <CardFooter>Footer</CardFooter>
            </Card>
          </CardExample>
        ))}
        <CardExample label="With an action and a line" name="action">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Title</CardTitle>
              <CardDescription>Description</CardDescription>
              <CardAction>
                <Button variant="outline" size="sm">
                  Action
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>Content</CardContent>
          </Card>
        </CardExample>
        <CardExample label="With an image first" name="image-first">
          <Card>
            <CardImage />
            <CardContent>Content</CardContent>
          </Card>
        </CardExample>
        <CardExample label="With an image last" name="image-last">
          <Card>
            <CardContent>Content</CardContent>
            <CardImage />
          </Card>
        </CardExample>
      </div>
    </SampleSection>
  )
}

interface CardExampleProps {
  readonly label: string
  readonly name: string
  readonly children: ReactNode
}

function CardExample({ label, name, children }: CardExampleProps) {
  return (
    <LabelledSample label={label} name={`card/${name}`} className="max-w-sm">
      {children}
    </LabelledSample>
  )
}

/** Right inside the card, where the card's rule looks for one. */
function CardImage() {
  return <img src={IMAGE} alt="Hills" className="h-24 w-full object-cover" />
}
