import { cn } from "cn"
import { KeyRoundIcon } from "lucide-react"
import { Badge } from "@/catalog/2026-12/preview/badge"
import { Button, buttonVariants } from "@/catalog/2026-12/preview/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/catalog/2026-12/preview/card"
import { Logo, SHOP_NAME } from "../shared/brand"
import { CheckboxField } from "../shared/checkbox-field"
import { TextField } from "../shared/text-field"

/** An example page: signing in to an online shop. */
export function SignInPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <News />
      <main className="grid place-content-center justify-items-center gap-6 bg-muted p-6">
        <Logo className="bg-primary text-primary-foreground" />
        <Card className="w-[24rem] max-w-full">
          <CardHeader className="text-center">
            <CardTitle>
              <h1>Sign in to {SHOP_NAME}</h1>
            </CardTitle>
            <CardDescription>Welcome back to your shop.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <form className="grid gap-4">
              <TextField
                label="Email"
                type="email"
                placeholder="name@example.com"
              />
              <TextField
                label="Password"
                type="password"
                // Chromium ignores "off" for passwords. It leaves a one-time
                // code alone.
                autoComplete="one-time-code"
              />
              <CheckboxField label="Keep me signed in" defaultChecked />
              <Button type="submit" size="lg">
                Sign in
              </Button>
            </form>
            <p className="flex items-center gap-3 text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
              or
            </p>
            <Button variant="outline" size="lg">
              <KeyRoundIcon data-icon="inline-start" />
              Use a passkey
            </Button>
            <a href="#" className={cn(buttonVariants({ variant: "link" }))}>
              Forgot your password?
            </a>
          </CardContent>
          <CardFooter className="justify-center gap-1">
            <span className="text-muted-foreground">New here?</span>
            <a href="#" className="underline underline-offset-4">
              Open a shop
            </a>
          </CardFooter>
        </Card>
      </main>
    </div>
  )
}

/** Shows the main colour on a large area. Only where there is room for it. */
function News() {
  return (
    <aside
      aria-label="News"
      className="hidden content-between gap-6 bg-primary p-10 text-primary-foreground lg:grid"
    >
      <p className="font-heading text-lg font-semibold">{SHOP_NAME}</p>
      <div className="grid max-w-[28rem] gap-4">
        <Badge variant="secondary">New in December</Badge>
        <h2 className="font-heading text-3xl font-semibold tracking-tight text-balance">
          Print every label for the day in one go.
        </h2>
        <p>
          Tick the orders you have packed, and the labels come out in the order
          of the courier&rsquo;s route.
        </p>
      </div>
      <p className="text-sm">Paper goods, made by hand.</p>
    </aside>
  )
}
