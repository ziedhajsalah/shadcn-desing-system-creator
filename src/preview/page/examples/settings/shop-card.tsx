import { Button } from "@/catalog/2026-12/preview/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/catalog/2026-12/preview/card"
import { SHOP_NAME } from "../shared/brand"
import { SelectField } from "../shared/select-field"
import type { OptionGroup } from "../shared/select-field"
import { TextField } from "../shared/text-field"
import { TIME_ZONES } from "./time-zones"

const ADDRESSES: ReadonlyArray<OptionGroup> = [
  {
    label: "Your addresses",
    items: [
      { value: "workshop", label: "Workshop, 4 Tanner's Yard" },
      { value: "stall", label: "Market stall, Row C" },
    ],
  },
]

export function ShopCard() {
  return (
    <form>
      <Card>
        <CardHeader>
          <CardTitle>
            <h2>Your shop</h2>
          </CardTitle>
          <CardDescription>
            Customers see these details on receipts and in emails.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
          <TextField label="Shop name" defaultValue={SHOP_NAME} />
          <TextField
            label="Contact email"
            type="email"
            defaultValue="hello@example"
            error="Enter the whole address, such as hello@example.com."
          />
          <TextField
            label="Web address"
            defaultValue="tindlebrook.example.com"
            hint="Ask support to change this."
            disabled
          />
          <TextField
            label="Logo"
            type="file"
            accept="image/*"
            hint="A square picture, up to 2 MB."
          />
          <SelectField
            label="Time zone"
            groups={TIME_ZONES}
            defaultValue="london"
          />
          <SelectField
            label="Send orders from"
            groups={ADDRESSES}
            placeholder="Choose an address"
          />
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <p className="mr-auto text-muted-foreground">
            Last saved on 18 December
          </p>
          <Button variant="ghost">Discard</Button>
          <Button type="submit">Save changes</Button>
        </CardFooter>
      </Card>
    </form>
  )
}
