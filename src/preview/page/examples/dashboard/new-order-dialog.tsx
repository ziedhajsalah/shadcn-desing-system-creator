import { PlusIcon } from "lucide-react"
import { useRef } from "react"
import { Button } from "@/catalog/2026-12/preview/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/catalog/2026-12/preview/dialog"
import { CheckboxField } from "../shared/checkbox-field"
import { SelectField } from "../shared/select-field"
import type { OptionGroup } from "../shared/select-field"
import { TextField } from "../shared/text-field"

const DELIVERY: ReadonlyArray<OptionGroup> = [
  {
    label: "Post",
    items: [
      { value: "standard", label: "Standard, 3 to 5 days" },
      { value: "express", label: "Express, next day" },
    ],
  },
  {
    label: "In person",
    items: [
      { value: "shop", label: "Collect from the shop" },
      { value: "stall", label: "Collect from the stall", disabled: true },
    ],
  },
]

export function NewOrderDialog() {
  const customer = useRef<HTMLInputElement>(null)

  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <PlusIcon data-icon="inline-start" />
        New order
      </DialogTrigger>
      {/* By default, the link above the fields would get the focus. */}
      <DialogContent initialFocus={customer}>
        <DialogHeader>
          <DialogTitle>New order</DialogTitle>
          <DialogDescription>
            For orders by phone or at the stall. Look in the{" "}
            <a href="#">stock list</a> first.
          </DialogDescription>
        </DialogHeader>
        <form className="grid gap-4">
          <TextField
            ref={customer}
            label="Customer"
            placeholder="Name or email address"
          />
          <SelectField
            label="Delivery"
            groups={DELIVERY}
            defaultValue="standard"
          />
          <CheckboxField label="Email a receipt" defaultChecked />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit">Create order</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
