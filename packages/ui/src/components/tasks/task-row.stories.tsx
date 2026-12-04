import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { TaskRow } from "./task-row"

const meta = {
  title: "Components/Tasks/TaskRow",
  component: TaskRow,
  args: {
    name: "Track parcels and remind me",
    kind: "agent",
    schedule: "Every 2 hours, 08:00–20:00",
    next: "Today 16:00",
    status: "running",
    onClick: fn(),
  },
  decorators: [(Story) => <div className="w-80 rounded-xl bg-sidebar p-2">{Story()}</div>],
} satisfies Meta<typeof TaskRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Selected: Story = { args: { selected: true } }

export const Script: Story = {
  args: {
    name: "Morning promos",
    kind: "script",
    schedule: "Every day at 08:00",
    next: "Tomorrow 08:00",
    status: "done",
  },
}

export const Off: Story = { args: { enabled: false, status: "failed", next: "Paused" } }

export const Disabled: Story = { args: { disabled: true } }

export const NoSchedule: Story = { args: { schedule: undefined, next: undefined, status: "queued" } }

export const LongAndUnbroken: Story = {
  render: (args) => (
    <Narrow width={240}>
      <TaskRow {...args} name={text.long} schedule={text.long} next={text.unbroken} />
      <TaskRow {...args} name={text.unbroken} schedule={text.unbroken} status="waiting" />
    </Narrow>
  ),
}

const statuses = ["done", "failed", "waiting", "queued", "cancelled", "skipped"] as const

export const Many: Story = {
  render: (args) => (
    <div className="grid gap-px">
      {many(12, (i) => (
        <TaskRow
          key={i}
          {...args}
          name={`Task ${i + 1}`}
          kind={i % 3 === 0 ? "agent" : "script"}
          status={statuses[i % statuses.length]}
          selected={i === 2}
        />
      ))}
    </div>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <TaskRow {...args} name="تتبع الطرود" schedule="كل ساعتين" next="اليوم 16:00" statusLabel="قيد التشغيل" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <TaskRow {...args} selected />
      <TaskRow {...args} kind="script" status="failed" />
    </LookGrid>
  ),
}
