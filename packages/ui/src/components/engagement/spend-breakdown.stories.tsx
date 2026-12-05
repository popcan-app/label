import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Button } from "../button"
import { formatMinor } from "./engagement-format"
import { SpendBreakdown } from "./spend-breakdown"

const dollars = (value: number) => formatMinor(value, { symbol: "$", trimWholeZeros: false })

const meta = {
  title: "Components/Engagement/SpendBreakdown",
  component: SpendBreakdown,
  args: {
    label: "Spend by model",
    format: dollars,
    totalLabel: "Last 30 days",
    items: [
      { id: "opus", label: "Opus 5.5", value: 984, tone: "primary", detail: "Chats, hard tasks" },
      { id: "sonnet", label: "Sonnet 5.5", value: 412, tone: "agent", detail: "Scheduled AI tasks" },
      { id: "haiku", label: "Haiku 5.5", value: 86, tone: "ok", detail: "Inbox sorting" },
      { id: "local", label: "Local model", value: 0, tone: "muted", detail: "Free" },
    ],
  },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof SpendBreakdown>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

const gb = (value: number) => `${value} GB`
const mb = (value: number) => `${value} MB`
const percent = (value: number) => `${value}%`

export const StorageWithCapacity: Story = {
  args: {
    label: "Storage on the server",
    format: gb,
    totalLabel: undefined,
    capacity: 64,
    legend: "inline",
    showShares: false,
    summary: (
      <p className="flex flex-wrap items-baseline gap-x-2">
        <b className="text-2xl font-semibold tracking-tight tabular-nums">34 GB</b>
        <span className="text-sm text-muted-foreground tabular-nums">of 64 GB</span>
      </p>
    ),
    items: [
      { id: "devices", label: "Devices", value: 18, tone: "primary" },
      { id: "backups", label: "Backups", value: 9, tone: "agent" },
      { id: "recordings", label: "Recordings", value: 5, tone: "warn" },
      { id: "other", label: "Other", value: 2, tone: "muted" },
    ],
  },
}

export const FullCapacity: Story = {
  args: { ...StorageWithCapacity.args, capacity: 30, summary: undefined },
}

export const InlineShares: Story = {
  args: {
    label: "Where traffic went today",
    format: percent,
    totalLabel: undefined,
    legend: "inline",
    showShares: false,
    items: [
      { id: "direct", label: "Direct", value: 58, tone: "ok" },
      { id: "amsterdam", label: "VPN · Amsterdam", value: 24, tone: "primary" },
      { id: "new-york", label: "VPN · New York", value: 13, tone: "agent" },
      { id: "blocked", label: "Blocked", value: 5, tone: "danger" },
    ],
  },
}

export const WithActions: Story = {
  args: {
    label: "App storage",
    format: mb,
    totalLabel: undefined,
    showShares: false,
    items: [
      { id: "app", label: "App", value: 84, tone: "primary" },
      {
        id: "data",
        label: "Data",
        value: 212,
        tone: "agent",
        action: (
          <Button size="sm" variant="danger-ghost" onClick={fn()}>
            Clear data
          </Button>
        ),
      },
      {
        id: "cache",
        label: "Cache",
        value: 0,
        tone: "warn",
        action: (
          <Button size="sm" disabled title="Cache is empty" onClick={fn()}>
            Clear cache
          </Button>
        ),
      },
    ],
  },
}

export const NoLegend: Story = { args: { legend: "none" } }

export const Rows: Story = {
  args: {
    variant: "rows",
    label: "Where the money goes",
    items: [
      { id: "devices", label: "Test devices and SIMs", value: 38, tone: "primary" },
      { id: "servers", label: "Build and image servers", value: 27, tone: "agent" },
      { id: "domains", label: "Domains and email", value: 9, tone: "ok" },
      { id: "time", label: "Time for new features", value: 26, tone: "brand" },
    ],
  },
}

export const RowsLongText: Story = {
  decorators: [(Story) => <Narrow width={220}>{Story()}</Narrow>],
  args: {
    variant: "rows",
    items: [
      { id: "a", label: text.unbroken, value: 1 },
      { id: "b", label: text.long, value: 3 },
    ],
  },
}

export const ByAgent: Story = {
  args: {
    label: "Spend by agent",
    totalLabel: undefined,
    items: [
      { id: "built-in", label: "Built-in agent", value: 1120 },
      { id: "desktop", label: "Desktop client", value: 380 },
      { id: "editor", label: "Code editor", value: 150 },
    ],
  },
}

export const EvenThirds: Story = {
  args: {
    items: [
      { id: "a", label: "Agent A", value: 1 },
      { id: "b", label: "Agent B", value: 1 },
      { id: "c", label: "Agent C", value: 1 },
    ],
  },
}

export const ManyFolded: Story = {
  args: { items: many(40, (index) => ({ id: `task-${index}`, label: `Task ${index + 1}`, value: 400 - index * 9 })) },
}

export const Empty: Story = { args: { items: [], emptyText: "Nothing spent yet" } }

export const AllZero: Story = {
  args: { items: [{ id: "local", label: "Local model", value: 0 }], emptyText: "Only free models were used" },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <SpendBreakdown
        {...args}
        totalLabel={text.long}
        items={[
          { id: "u", label: text.unbroken, value: 123_456_789, detail: text.long },
          { id: "l", label: text.long, value: 1 },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SpendBreakdown {...args} label="الإنفاق حسب النموذج" totalLabel="آخر 30 يومًا" otherLabel="أخرى" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SpendBreakdown {...args} />
    </LookGrid>
  ),
}
