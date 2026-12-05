import { LookGrid, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import type { CalendarEvent } from "./event-card"
import { MonthGrid } from "./month-grid"
import { storyAt, storyEvents, storyHostile, storyNow, storyZone } from "@popcan/storybook-kit"

const busy: CalendarEvent[] = many(9, (index) => ({
  id: `b${index}`,
  title: `Meeting ${index + 1}`,
  start: storyAt(1, 8 + index),
  end: storyAt(1, 9 + index),
  tone: "agent",
}))

const long: CalendarEvent[] = [
  { id: "long", title: text.long, start: storyAt(0, 10), end: storyAt(0, 11) },
  { id: "id", title: text.unbroken, start: storyAt(0, 12), end: storyAt(0, 13) },
  storyHostile,
]

const meta = {
  title: "Components/Calendar/MonthGrid",
  component: MonthGrid,
  args: {
    events: storyEvents,
    year: 2026,
    month: 11,
    now: storyNow,
    timeZone: storyZone,
    label: "December 2026",
    onEventSelect: fn(),
    onDaySelect: fn(),
  },
  decorators: [(Story) => <div className="grid h-[36rem] max-w-full min-w-0">{Story()}</div>],
} satisfies Meta<typeof MonthGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SundayStart: Story = { args: { weekStart: 0 } }

export const FlexibleWeeks: Story = { args: { fixedWeeks: false, year: 2027, month: 1 } }

export const ManyInOneDay: Story = { args: { events: [...storyEvents, ...busy], maxPerDay: 2 } }

export const ReadOnly: Story = { args: { onEventSelect: undefined, onDaySelect: undefined } }

export const LongAndHostile: Story = { args: { events: long } }

export const Empty: Story = { args: { events: [] } }

export const Narrow: Story = { decorators: [(Story) => <div className="grid h-96 w-80">{Story()}</div>] }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="grid min-h-0">
      <MonthGrid {...args} moreLabel={(count) => `+${count} أخرى`} />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="grid h-96 min-w-0">
        <MonthGrid {...args} maxPerDay={1} />
      </div>
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
