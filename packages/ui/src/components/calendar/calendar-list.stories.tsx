import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "../button"
import { Empty } from "../empty"
import { CalendarList } from "./calendar-list"
import type { CalendarEvent } from "./event-card"
import { storyAt, storyEvents, storyHostile, storyNow, storyZone } from "@popcan/storybook-kit"

const upcoming = storyEvents.filter((event) => event.end > storyNow)
const lots: CalendarEvent[] = many(120, (index) => ({
  id: `l${index}`,
  title: `Event ${index + 1}`,
  calendar: "Work",
  start: storyAt(Math.floor(index / 3), 9 + (index % 3) * 2),
  end: storyAt(Math.floor(index / 3), 10 + (index % 3) * 2),
}))
const crowded: CalendarEvent[] = many(30, (index) => ({
  id: `c${index}`,
  title: `Crowded ${index + 1}`,
  start: storyAt(1, 9, index),
  end: storyAt(1, 10, index),
}))
const long: CalendarEvent[] = [
  {
    id: "long",
    title: text.long,
    calendar: text.long,
    source: text.unbroken,
    start: storyAt(0, 16),
    end: storyAt(0, 17),
  },
  storyHostile,
]
const openDevices = <Button size="sm">Open devices</Button>
const customEmpty = (
  <Empty title="No calendars shared" description="Turn on a device calendar to see events here." action={openDevices} />
)

const meta = {
  title: "Components/Calendar/CalendarList",
  component: CalendarList,
  args: { events: upcoming, now: storyNow, timeZone: storyZone, onSelect: fn(), onPageChange: fn() },
  decorators: [(Story) => <div className="w-96 max-w-full">{Story()}</div>],
} satisfies Meta<typeof CalendarList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Flat: Story = { args: { grouped: false, maxItems: 7 } }

export const Paged: Story = { args: { events: lots, pageSize: 5 } }

export const CrowdedDayCapped: Story = {
  args: {
    events: crowded,
    maxPerDay: 6,
  },
}

export const LastPage: Story = { args: { events: lots, pageSize: 5, defaultPage: 99 } }

export const Zero: Story = { args: { events: [] } }

export const CustomEmpty: Story = { args: { events: [], empty: customEmpty } }

export const LongTextNarrow: Story = {
  render: (args) => (
    <Narrow>
      <CalendarList {...args} events={long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CalendarList {...args} labels={{ today: "اليوم", tomorrow: "غدًا" }} />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <CalendarList {...args} pageSize={1} />
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
