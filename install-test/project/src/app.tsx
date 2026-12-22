import type { ComponentType } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

/** The examples of the preview page. The test copies them into this project. */
const samples = import.meta.glob<Record<string, ComponentType>>(
  "./samples/*.tsx",
  { eager: true }
)

export function App() {
  return window.location.pathname === "/samples" ? <Samples /> : <Everything />
}

/** Has the same elements as the preview page, because components inherit styles. */
function Samples() {
  return (
    <main className="p-6">
      <h1 className="sr-only">Preview</h1>
      {Object.values(samples)
        .flatMap((file) => Object.values(file))
        .map((Sample) => (
          <Sample key={Sample.name} />
        ))}
    </main>
  )
}

/** Uses each component that a design installs. */
function Everything() {
  return (
    <main className="grid gap-4 p-6">
      <Button>Button</Button>
      <Badge>Badge</Badge>
      <Input aria-label="Input" />
      <Checkbox aria-label="Checkbox" />
      <Card>
        <CardHeader>
          <CardTitle>Card</CardTitle>
        </CardHeader>
        <CardContent>Content</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Select" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="one">One</SelectItem>
        </SelectContent>
      </Select>
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
        <TabsContent value="one">First</TabsContent>
        <TabsContent value="two">Second</TabsContent>
      </Tabs>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          Open dialog
        </DialogTrigger>
        <DialogContent>
          <DialogTitle>Dialog</DialogTitle>
        </DialogContent>
      </Dialog>
    </main>
  )
}
