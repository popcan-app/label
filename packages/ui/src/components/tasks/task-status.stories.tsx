import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { taskStatuses } from "./task-format"
import { TaskStatusPill } from "./task-status"

const meta = {
  title: "Components/Tasks/TaskStatusPill",
  component: TaskStatusPill,
  args: { status: "running" },
} satisfies Meta<typeof TaskStatusPill>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const AllStatuses: Story = {
  render: () => (
    <Row>
      {taskStatuses.map((status) => (
        <TaskStatusPill key={status} status={status} />
      ))}
    </Row>
  ),
}

export const Medium: Story = {
  render: () => (
    <Row>
      {taskStatuses.map((status) => (
        <TaskStatusPill key={status} status={status} size="md" />
      ))}
    </Row>
  ),
}

export const LongLabel: Story = {
  render: () => (
    <Narrow width={140}>
      <TaskStatusPill status="waiting" label={text.long} />
      <TaskStatusPill status="failed" label={text.unbroken} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Row>
        <TaskStatusPill status="running" label="قيد التشغيل" />
        <TaskStatusPill status="done" label="تم" />
      </Row>
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Row>
        {taskStatuses.map((status) => (
          <TaskStatusPill key={status} status={status} />
        ))}
      </Row>
    </LookGrid>
  ),
}
