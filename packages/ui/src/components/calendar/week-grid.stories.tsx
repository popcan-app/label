import { LookGrid, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import type { CalendarEvent } from "./event-card"
import { storyAt, storyEvents, storyHostile, storyNow, storyZone } from "@popcan/storybook-kit"
import { WeekGrid } from "./week-grid"

const crowded: CalendarEvent[] = many(12, (index) => ({
  id: `c${index}`,
  title: `Overlap ${index + 1}`,
  start: storyAt(0, 9, index * 20),
  end: storyAt(0, 11, index * 20),
  tone: index % 2 === 0 ? "primary" : "agent",
}))

const long: CalendarEvent[] = [
  { id: "long", title: text.long, start: storyAt(0, 10), end: storyAt(0, 10, 30) },
  { id: "id", title: text.unbroken, start: storyAt(0, 10), end: storyAt(0, 12) },
  { ...storyHostile },
  ...many(6, (index): CalendarEvent => ({
    id: `ad${index}`,
    title: `All-day ${index + 1}`,
    start: storyAt(0, 0),
    end: storyAt(1, 0),
    allDay: true,
  })),
]

const meta = {
  title: "Components/Calendar/WeekGrid",
  component: WeekGrid,
  args: {
    events: storyEvents,
    anchor: storyNow,
    now: storyNow,
    timeZone: storyZone,
    scrollToHour: 8,
    label: "Week",
    onEventSelect: fn(),
    onDaySelect: fn(),
  },
  decorators: [(Story) => <div className="grid h-[36rem] max-w-full min-w-0">{Story()}</div>],
} satisfies Meta<typeof WeekGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WorkingHours: Story = { args: { startHour: 7, endHour: 23, scrollToHour: undefined } }

export const SundayStart: Story = { args: { weekStart: 0 } }

export const ThreeDays: Story = { args: { days: 3, weekStart: 4 } }

export const TwelveHour: Story = { args: { hour12: true } }

export const ReadOnly: Story = { args: { onEventSelect: undefined, onDaySelect: undefined } }

export const Overlapping: Story = { args: { events: crowded } }

export const LongAndHostile: Story = { args: { events: long, maxAllDay: 2 } }

export const NextWeek: Story = { args: { anchor: storyAt(7, 12) } }

export const Empty: Story = { args: { events: [] } }

export const Narrow: Story = { decorators: [(Story) => <div className="grid h-96 w-80">{Story()}</div>] }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="grid min-h-0">
      <WeekGrid {...args} />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="grid h-80 min-w-0">
        <WeekGrid {...args} days={3} startHour={12} endHour={20} />
      </div>
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
