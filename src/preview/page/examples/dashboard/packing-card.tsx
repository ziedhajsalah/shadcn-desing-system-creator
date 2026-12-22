import { Button } from "@/catalog/2026-12/preview/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/catalog/2026-12/preview/card"
import { CheckboxField } from "../shared/checkbox-field"

export function PackingCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>To pack today</h2>
        </CardTitle>
        <CardDescription>The courier comes at 16:30.</CardDescription>
        <CardAction>
          <Button variant="secondary" size="xs">
            Print labels
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-4">
        <CheckboxField label="Order 1048" hint="Notebooks, 3" defaultChecked />
        <CheckboxField label="Order 1047" hint="Ink, blue" defaultChecked />
        <CheckboxField label="Order 1045" hint="Letter set, cream" />
        <CheckboxField label="Order 1041" hint="Waiting for stock" disabled />
      </CardContent>
    </Card>
  )
}
