import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ScheduleCard } from "./schedule-card"

const fields = [
  { label: "Device", value: "Tablet 11″" },
  { label: "Next run", value: "Mon 7 Dec 09:00" },
  { label: "Agent", value: "Claude via MCP" },
  { label: "Budget", value: "$1.00 a day" },
]

const meta = {
  title: "Components/Tasks/ScheduleCard",
  component: ScheduleCard,
  args: {
    title: "Weekly Notewise digest",
    summary: "Mondays at 09:00",
    kind: "agent",
    state: "pending",
    fields,
    onApprove: fn(),
    onPause: fn(),
    onResume: fn(),
    onDelete: fn(),
  },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof ScheduleCard>

export default meta
type Story = StoryObj<typeof meta>

export const Pending: Story = {}

export const Active: Story = { args: { state: "active" } }

export const Paused: Story = {
  args: { state: "paused", kind: "script", title: "Daily backup", summary: "Every day at 18:00" },
}

export const Approving: Story = { args: { busy: "approve" } }

export const Deleting: Story = { args: { state: "active", busy: "delete" } }

export const Disabled: Story = { args: { disabled: true } }

export const NoFields: Story = { args: { fields: [], note: "Asked by the built-in agent during a chat." } }

export const ReadOnly: Story = {
  args: { onApprove: undefined, onPause: undefined, onResume: undefined, onDelete: undefined, state: "active" },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <ScheduleCard
        {...args}
        title={text.unbroken}
        summary={text.long}
        fields={many(6, (i) => ({
          label: i === 0 ? text.long : `Field ${i}`,
          value: i === 1 ? text.unbroken : text.long,
        }))}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <ScheduleCard
        {...args}
        title="ملخص أسبوعي"
        summary="أيام الاثنين 09:00"
        fields={[{ label: "الجهاز", value: "الجهاز اللوحي" }]}
        labels={{
          approve: "موافقة",
          delete: "حذف",
          states: { pending: "بانتظار الموافقة", active: "نشط", paused: "متوقف" },
        }}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ScheduleCard {...args} />
    </LookGrid>
  ),
}
