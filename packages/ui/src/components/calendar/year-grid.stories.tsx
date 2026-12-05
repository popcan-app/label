import { LookGrid, many } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import type { CalendarEvent } from "./event-card"
import { storyAt, storyEvents, storyNow, storyZone } from "@popcan/storybook-kit"
import { YearGrid } from "./year-grid"

const dense: CalendarEvent[] = many(300, (index) => ({
  id: `d${index}`,
  title: `Event ${index + 1}`,
  start: storyAt(-330 + ((index * 7) % 360), 9),
  end: storyAt(-330 + ((index * 7) % 360), 10),
}))

const meta = {
  title: "Components/Calendar/YearGrid",
  component: YearGrid,
  args: { events: storyEvents, year: 2026, now: storyNow, timeZone: storyZone, label: "2026", onMonthSelect: fn() },
} satisfies Meta<typeof YearGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Dense: Story = { args: { events: dense } }

export const SundayStart: Story = { args: { weekStart: 0 } }

export const ReadOnly: Story = { args: { onMonthSelect: undefined } }

export const Empty: Story = { args: { events: [] } }

export const Narrow: Story = { decorators: [(Story) => <div className="w-56">{Story()}</div>] }

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <YearGrid {...args} countLabel={(count) => `${count} أحداث`} />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <YearGrid {...args} />
    </LookGrid>
  ),
}
