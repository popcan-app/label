import { LookGrid, Narrow, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import type { EventTone } from "./calendar-tone"
import { EventCard, type CalendarEvent } from "./event-card"
import { storyAt, storyHostile, storyNow, storyZone } from "@popcan/storybook-kit"

const base: CalendarEvent = {
  id: "review",
  title: "Design review: device stage",
  calendar: "Work",
  source: "Phone 6.1″",
  location: "Room 4",
  start: storyAt(0, 13, 45),
  end: storyAt(0, 15, 0),
  tone: "primary",
}

const soon: CalendarEvent = {
  ...base,
  id: "soon",
  title: "Parcel EX-2041 arrives",
  start: storyAt(0, 15, 10),
  end: storyAt(0, 16, 0),
  tone: "warn",
}
const later: CalendarEvent = {
  ...base,
  id: "later",
  title: "Morning swim",
  start: storyAt(1, 8, 0),
  end: storyAt(1, 8, 45),
  tone: "danger",
}
const past: CalendarEvent = { ...base, id: "past", title: "Stand-up", start: storyAt(0, 9, 30), end: storyAt(0, 10, 0) }
const minimal: CalendarEvent = {
  id: "minimal",
  title: "Call parents",
  start: storyAt(0, 18, 0),
  end: storyAt(0, 18, 30),
}
const overnight: CalendarEvent = {
  ...base,
  id: "night",
  title: "Night train",
  start: storyAt(0, 23, 0),
  end: storyAt(1, 1, 30),
  tone: "ok",
}
const long: CalendarEvent = {
  ...base,
  id: "long",
  title: text.long,
  calendar: text.long,
  source: text.unbroken,
  location: text.unbroken,
}
const tones: EventTone[] = ["primary", "agent", "ok", "warn", "danger", "brand", "muted"]

const meta = {
  title: "Components/Calendar/EventCard",
  component: EventCard,
  args: { event: base, now: storyNow, timeZone: storyZone },
  decorators: [(Story) => <div className="w-80 max-w-full">{Story()}</div>],
} satisfies Meta<typeof EventCard>

export default meta
type Story = StoryObj<typeof meta>

export const InProgress: Story = {}

export const StartingSoon: Story = { args: { event: soon } }

export const Later: Story = { args: { event: later } }

export const Past: Story = { args: { event: past } }

export const Selectable: Story = { args: { onSelect: fn() } }

export const Minimal: Story = { args: { event: minimal } }

export const SpansMidnight: Story = { args: { event: overnight } }

export const TwelveHour: Story = { args: { hour12: true } }

export const InvalidTimes: Story = { args: { event: { ...base, id: "bad", start: Number.NaN, end: Number.NaN } } }

export const LongTextNarrow: Story = {
  render: (args) => (
    <Narrow>
      <EventCard {...args} event={long} onSelect={fn()} />
    </Narrow>
  ),
}

export const HostileText: Story = { args: { event: storyHostile, onSelect: fn() } }

export const Tones: Story = {
  render: (args) => (
    <Stack>
      {tones.map((tone) => (
        <EventCard key={tone} {...args} className="w-full" event={{ ...base, id: tone, title: tone, tone }} />
      ))}
    </Stack>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Stack>
        <EventCard
          {...args}
          className="w-full"
          event={{ ...base, title: "مراجعة التصميم" }}
          labels={{ now: (left) => `الآن · ${left}` }}
        />
        <EventCard {...args} className="w-full" event={soon} />
      </Stack>
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <Stack>
        <EventCard {...args} className="w-full" />
        <EventCard {...args} className="w-full" event={soon} />
        <EventCard {...args} className="w-full" event={past} />
      </Stack>
    </LookGrid>
  ),
  decorators: [(Story) => <div className="w-full">{Story()}</div>],
}
