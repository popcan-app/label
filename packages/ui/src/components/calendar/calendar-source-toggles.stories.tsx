import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Empty } from "../empty"
import { CalendarSourceToggles, type CalendarSource } from "./calendar-source-toggles"
import type { EventTone } from "./calendar-tone"

const sources: CalendarSource[] = [
  { id: "work", name: "Work", device: "Phone 6.1″", tone: "primary", count: 9 },
  { id: "home", name: "Home", device: "Daily", tone: "ok", count: 8 },
  { id: "deliveries", name: "Deliveries", device: "Daily", tone: "warn", count: 2 },
  { id: "fitness", name: "FitTrail", device: "Daily", tone: "danger", count: 1 },
  { id: "study", name: "Study", device: "Tablet 11″", tone: "agent", count: 0 },
]

const tones: EventTone[] = ["primary", "agent", "ok", "warn", "danger", "brand", "muted"]

const meta = {
  title: "Components/Calendar/CalendarSourceToggles",
  component: CalendarSourceToggles,
  args: { sources, hiddenIds: ["deliveries"], onToggle: fn() },
  decorators: [(Story) => <div className="max-w-80">{Story()}</div>],
} satisfies Meta<typeof CalendarSourceToggles>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

function ToggleDemo() {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  return (
    <CalendarSourceToggles
      sources={sources}
      hiddenIds={hidden}
      onToggle={(id, shown) => {
        const next = new Set(hidden)
        if (shown) next.delete(id)
        else next.add(id)
        setHidden(next)
      }}
    />
  )
}

export const Interactive: Story = { render: () => <ToggleDemo /> }

export const AllHidden: Story = { args: { hiddenIds: sources.map((s) => s.id) } }

export const WithoutCounts: Story = {
  args: { sources: sources.map(({ count: _count, ...rest }) => rest) },
}

export const Disabled: Story = { args: { disabledReason: "The server is offline. Calendars come back with it." } }

export const NoSources: Story = {
  args: {
    sources: [],
    empty: <Empty title="No calendars yet" description="Calendars from your devices show here." />,
  },
}

export const ManySources: Story = {
  args: {
    sources: many(60, (index) => ({
      id: `s${index}`,
      name: `Calendar ${index + 1}`,
      device: `Device ${(index % 4) + 1}`,
      tone: tones[index % tones.length],
      count: index * 3,
    })),
    hiddenIds: [],
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <CalendarSourceToggles
        {...args}
        sources={[
          { id: "a", name: text.long, device: text.unbroken, tone: "brand", count: 123_456 },
          { id: "b", name: text.unbroken, device: text.unbroken, tone: "muted", count: 1 },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CalendarSourceToggles
        {...args}
        sources={[
          { id: "work", name: "العمل", device: "الهاتف", tone: "primary", count: 9 },
          { id: "home", name: "المنزل", device: "الهاتف", tone: "ok", count: 2 },
        ]}
        labels={{
          title: "التقويمات",
          summary: (calendars, devices) => `${calendars} تقويم من ${devices} جهاز`,
          events: (count) => `${count} حدث`,
          show: (name) => `إظهار ${name}`,
        }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <CalendarSourceToggles {...args} />
    </LookGrid>
  ),
}
