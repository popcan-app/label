import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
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
