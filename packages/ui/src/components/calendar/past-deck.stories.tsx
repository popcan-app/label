import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import type { CalendarEvent } from "./event-card"
import { PastDeck } from "./past-deck"
import { storyAt, storyEvents, storyHostile, storyNow, storyZone } from "@popcan/storybook-kit"

const today = storyEvents.filter(
  (event) => event.start >= storyAt(0, 0) && event.start < storyAt(1, 0) && !event.allDay,
)
const single = today.slice(0, 1)
const lots: CalendarEvent[] = many(40, (index) => ({
  id: `past-${index}`,
  title: `Check-in ${index + 1}`,
  calendar: "Work",
  source: "Daily",
  start: storyAt(0, 0, index * 15),
  end: storyAt(0, 0, index * 15 + 10),
}))
const long: CalendarEvent[] = [
  { id: "long", title: text.long, calendar: text.unbroken, start: storyAt(0, 8), end: storyAt(0, 9) },
  { ...storyHostile, start: storyAt(0, 9), end: storyAt(0, 10) },
]

const meta = {
  title: "Components/Calendar/PastDeck",
  component: PastDeck,
  args: { events: today, now: storyNow, timeZone: storyZone, onOpenChange: fn(), onSelect: fn() },
  decorators: [(Story) => <div className="w-80 max-w-full">{Story()}</div>],
} satisfies Meta<typeof PastDeck>

export default meta
type Story = StoryObj<typeof meta>

export const Collapsed: Story = {}

export const Expanded: Story = { args: { defaultOpen: true } }

export const Single: Story = { args: { events: single } }

export const ManyCapped: Story = { args: { events: lots, defaultOpen: true, maxItems: 8 } }

export const Zero: Story = { args: { events: [] } }

export const LongTextNarrow: Story = {
  render: (args) => (
    <Narrow>
      <PastDeck {...args} events={long} defaultOpen />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <PastDeck {...args} collapsedLabel={(count) => `${count} سابقة`} hideLabel="إخفاء" />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <PastDeck {...args} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
