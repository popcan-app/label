import { LookGrid, Narrow, sampleMatrix, sampleTickets, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { CalendarPlus, Eye, Film, Plane, TrainFront, Utensils } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { ActorTag } from "../vault/actor-tag"
import { TicketNotch, TicketView } from "./ticket-view"

const [dinner, train, film, flight] = sampleTickets

function ticketArgs(ticket: (typeof sampleTickets)[number] | undefined) {
  if (!ticket) return {}
  const { id: _id, art: _art, tone: _tone, soon: _soon, ...rest } = ticket
  return rest
}

const actions = (
  <>
    <Button variant="primary" onClick={fn()}>
      <Eye aria-hidden />
      Show full screen
    </Button>
    <Button onClick={fn()}>
      <CalendarPlus aria-hidden />
      Add to calendar
    </Button>
  </>
)

const source = (
  <>
    <ActorTag actor="mcp" label="Claude via MCP" size="sm" />
    <span>found this in an email and checked it in the app</span>
  </>
)

const meta = {
  title: "Components/Wallet/TicketView",
  component: TicketView,
  args: {
    appName: dinner?.appName ?? "Café Example",
    color: dinner?.color ?? "orange",
    icon: <Utensils />,
    date: dinner?.date ?? "Today",
    headline: dinner?.headline ?? "19:00",
    title: dinner?.title ?? "Café Example",
    subtitle: dinner?.subtitle,
    time: dinner?.time ?? "19:00",
    fields: dinner?.fields,
    modules: sampleMatrix(21, 7),
    actions,
    source,
  },
  decorators: [(Story) => <div className="max-w-xl bg-background p-4">{Story()}</div>],
} satisfies Meta<typeof TicketView>

export default meta
type Story = StoryObj<typeof meta>

export const Booking: Story = {}

export const Train: Story = {
  args: { ...ticketArgs(train), icon: <TrainFront />, modules: sampleMatrix(21, 9) },
}

export const Cinema: Story = {
  args: { ...ticketArgs(film), icon: <Film />, modules: sampleMatrix(21, 11) },
}

export const Flight: Story = {
  args: {
    ...ticketArgs(flight),
    icon: <Plane />,
    modules: sampleMatrix(21, 13),
    actions: undefined,
    source: undefined,
  },
}

export const NoFields: Story = { args: { fields: [], subtitle: undefined } }

export const LongText: Story = {
  args: {
    appName: text.long,
    headline: text.unbroken,
    title: text.long,
    subtitle: text.unbroken,
    fields: [
      { label: text.long, value: text.unbroken },
      { label: "Seat", value: text.unbroken },
      { label: "Gate", value: "B12" },
      { label: "Ignored", value: "beyond the cap" },
    ],
  },
  render: (args) => (
    <Narrow width={260}>
      <TicketView {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <TicketView {...args} appName="مقهى المثال" title="مقهى المثال" subtitle="طاولة لشخصين" date="اليوم" />
    </div>
  ),
}

export const Notches: Story = {
  render: () => (
    <div className="relative h-16 w-64 rounded-xl bg-surface shadow-indicator">
      <TicketNotch side="start" className="top-1/2" />
      <TicketNotch side="end" className="top-1/2" />
    </div>
  ),
}

export const AllLooks: Story = {
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
  render: (args) => (
    <LookGrid>
      <TicketView {...args} actions={undefined} source={undefined} />
    </LookGrid>
  ),
}
