import { Button } from "@/catalog/2026-12/preview/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/catalog/2026-12/preview/card"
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
import { SHOP_NAME } from "../shared/brand"
import { TextField } from "../shared/text-field"

export function CloseShopCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Close your shop</h2>
        </CardTitle>
        <CardDescription>
          Open orders are refunded, and the web address stops working.
        </CardDescription>
        <CardAction>
          <CloseShopDialog />
        </CardAction>
      </CardHeader>
    </Card>
  )
}

function CloseShopDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="destructive" />}>
        Close shop
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Close {SHOP_NAME}?</DialogTitle>
          <DialogDescription>
            This refunds 12 open orders. You cannot undo it.
          </DialogDescription>
        </DialogHeader>
        <form className="grid gap-4">
          <TextField label={`Type "${SHOP_NAME}" to confirm`} />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Keep it open
            </DialogClose>
            <Button type="submit" variant="destructive">
              Close shop
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
