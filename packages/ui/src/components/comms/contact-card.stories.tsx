import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { TriangleExclamationPoint } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { ContactCard } from "./contact-card"

const duplicateNotice = (
  <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg bg-warn-soft px-3 py-2 text-xs text-warn">
    <TriangleExclamationPoint aria-hidden className="size-3.5 shrink-0" />
    <span className="min-w-0 flex-1">Looks like Sam R. on Tablet 11″</span>
    <Button size="sm" onClick={fn()}>
      Merge
    </Button>
  </div>
)

const meta = {
  title: "Components/Comms/ContactCard",
  component: ContactCard,
  args: {
    name: "Jonas Berg",
    seed: "c2",
    organization: "Example Studio",
    phones: [
      { label: "Mobile", value: "+44 7700 900123" },
      { label: "Work", value: "+44 20 7946 0018" },
    ],
    emails: [{ value: "jonas@example.org" }],
    devices: [
      { id: "pixel", name: "Pixel-ish 6.1″", synced: true },
      { id: "tablet", name: "Tablet 11″", kind: "tablet", synced: true },
      { id: "daily", name: "Daily phone", synced: false },
    ],
    note: "Design reviews on Thursdays",
    onCall: fn(),
    onMessage: fn(),
    onEmail: fn(),
    onEdit: fn(),
    onCopyValue: fn(),
    onAddToDevice: fn(),
  },
  decorators: [(Story) => <div className="w-96 max-w-full rounded-xl bg-background">{Story()}</div>],
} satisfies Meta<typeof ContactCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NoEmail: Story = { args: { emails: [] } }

export const NothingToReach: Story = { args: { phones: [], emails: [], note: undefined } }

export const AgentAnswers: Story = {
  args: {
    name: "Parcelo Courier",
    organization: "Parcelo",
    phones: [{ label: "Hotline", value: "+1 555 0177" }],
    emails: [],
    agentNote: "Agents may answer calls from this contact and leave you a summary in Inbox.",
  },
}

export const Duplicate: Story = { args: { name: "Sam Rivera", notice: duplicateNotice } }

export const NoDevices: Story = { args: { devices: [] } }

export const ReadOnly: Story = {
  args: {
    onCall: undefined,
    onMessage: undefined,
    onEmail: undefined,
    onEdit: undefined,
    onCopyValue: undefined,
    onAddToDevice: undefined,
  },
}

export const ManyRows: Story = {
  args: {
    maxRows: 5,
    phones: Array.from({ length: 30 }, (_, i) => ({ label: `Line ${i + 1}`, value: `+1 555 ${1000 + i}` })),
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <ContactCard
        {...args}
        name={text.long}
        organization={text.unbroken}
        emails={[{ value: `${text.unbroken}@example.com` }]}
        note={`${text.long} ${text.unbroken}`}
        devices={[{ id: "u", name: text.unbroken, synced: true }]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ContactCard
        {...args}
        name="ليلى حداد"
        organization="مقهى"
        labels={{ call: "اتصال", message: "رسالة", email: "بريد", edit: "تعديل" }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ContactCard {...args} />
    </LookGrid>
  ),
}
