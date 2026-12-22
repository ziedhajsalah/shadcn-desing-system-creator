import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/catalog/2026-12/preview/card"
import { CheckboxField } from "../shared/checkbox-field"

export function EmailsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Emails to customers</h2>
        </CardTitle>
        <CardDescription>Choose what your shop sends for you.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <CheckboxField
          label="Order confirmation"
          hint="Always on, because customers need a receipt."
          defaultChecked
          disabled
        />
        <CheckboxField
          label="Parcel on its way"
          hint="With a link to follow the parcel."
          defaultChecked
        />
        <CheckboxField
          label="Request for a review"
          hint="A week after the parcel arrives."
        />
        <CheckboxField
          label="Customers agreed to get offers"
          error="Confirm this before you send any offers."
        />
      </CardContent>
    </Card>
  )
}
