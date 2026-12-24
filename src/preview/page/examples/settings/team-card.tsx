import { Badge } from "@/catalog/components/badge"
import { Button } from "@/catalog/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/catalog/components/card"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/catalog/components/select"
import { RemoveSymbol } from "../../icons"
import { TextField } from "../shared/text-field"

const ROLES = [
  { value: "owner", label: "Owner" },
  { value: "manager", label: "Manager" },
  { value: "packer", label: "Packer" },
]

const MEMBERS = [
  { name: "Amara Okoye", email: "amara@example.com", role: "owner" },
  { name: "Rowan Teller", email: "rowan@example.com", role: "manager" },
  { name: "Mina Castell", email: "mina@example.com", role: "packer" },
  {
    name: "Jonah Pike",
    email: "jonah@example.com",
    role: "packer",
    isInvited: true,
  },
]

export function TeamCard() {
  return (
    <form>
      <Card>
        <CardHeader>
          <CardTitle>
            <h2>Team</h2>
          </CardTitle>
          <CardDescription>
            Managers can refund orders. Packers can only see them.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid divide-y">
            {MEMBERS.map((member) => (
              <Member key={member.email} {...member} />
            ))}
          </ul>
        </CardContent>
        <CardFooter className="items-end gap-2">
          <div className="flex-1">
            <TextField
              label="Invite someone"
              type="email"
              placeholder="name@example.com"
            />
          </div>
          <Button type="submit" variant="secondary">
            Send invitation
          </Button>
        </CardFooter>
      </Card>
    </form>
  )
}

function Member({
  name,
  email,
  role,
  isInvited = false,
}: (typeof MEMBERS)[number]) {
  const isOwner = role === "owner"

  return (
    <li className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-medium">
          {name}
          {isInvited && <Badge variant="outline">Invited</Badge>}
        </p>
        <p className="truncate text-muted-foreground">{email}</p>
      </div>
      <Select items={ROLES} defaultValue={role} disabled={isOwner}>
        <SelectTrigger size="sm" aria-label={`Role of ${name}`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {ROLES.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={`Remove ${name}`}
        disabled={isOwner}
      >
        <RemoveSymbol />
      </Button>
    </li>
  )
}
