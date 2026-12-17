import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  RequestedPermissions,
  SignerNote,
  StoreLinks,
  storeLinkKinds,
  StoreNotes,
  type SignerState,
} from "./store-notes"

const notes = [
  { id: "trackers", title: "It has a tracker", description: "It tells its maker how often you open it." },
  { id: "network", tone: "danger" as const, title: "It depends on a paid service" },
]

const permissions = [
  { id: "place", label: "Place", description: "For the forecast where you are", risky: true },
  { id: "notifications", label: "Notifications" },
]

const links = storeLinkKinds.map((kind) => ({
  kind,
  href: kind === "email" ? "mailto:hello@example.com" : `https://example.com/${kind}`,
  description: kind === "email" ? "hello@example.com" : "example.com",
}))

const signers: SignerState[] = ["will-check", "checked", "unknown", "different"]

const meta = {
  title: "Components/Apps/StoreNotes",
  component: StoreNotes,
  args: { notes },
} satisfies Meta<typeof StoreNotes>

export default meta
type Story = StoryObj<typeof meta>

const all = (
  <div className="grid min-w-0 gap-4">
    <StoreNotes notes={notes} />
    <RequestedPermissions permissions={permissions} />
    <StoreLinks links={links.slice(0, 4)} />
    <SignerNote maker="Example Skies" />
  </div>
)

export const Default: Story = {}

export const NoNotes: Story = { args: { notes: [] } }

export const Permissions: Story = { render: () => <RequestedPermissions permissions={permissions} /> }

export const NoPermissions: Story = { render: () => <RequestedPermissions permissions={[]} /> }

export const Links: Story = { render: () => <StoreLinks links={links} /> }

export const Signers: Story = {
  render: () => (
    <div className="grid gap-3">
      {signers.map((state) => (
        <SignerNote key={state} maker="Example Skies" state={state} fingerprint="3F:9A:07:C1:5E:22" />
      ))}
    </div>
  ),
}

export const LongText: Story = {
  render: () => (
    <Narrow>
      <div className="grid gap-3">
        <StoreNotes notes={[{ id: "1", title: text.long, description: text.unbroken }]} />
        <RequestedPermissions permissions={[{ id: "1", label: text.long, description: text.unbroken, risky: true }]} />
        <StoreLinks links={[{ kind: "website", href: "https://example.com/", description: text.unbroken }]} />
        <SignerNote maker={text.unbroken} fingerprint={text.unbroken} />
      </div>
    </Narrow>
  ),
}

export const Many: Story = {
  render: () => (
    <RequestedPermissions
      permissions={many(60, (index) => ({
        id: String(index),
        label: `Permission ${index + 1}`,
        risky: index % 9 === 0,
      }))}
    />
  ),
}

export const RightToLeft: Story = { render: () => <div dir="rtl">{all}</div> }

export const AllLooks: Story = { render: () => <LookGrid>{all}</LookGrid> }
