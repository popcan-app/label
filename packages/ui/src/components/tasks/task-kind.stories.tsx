import { LookGrid, Narrow, Row, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { TaskKindIcon, TaskKindTag } from "./task-kind"

const meta = {
  title: "Components/Tasks/TaskKind",
  component: TaskKindTag,
  args: { kind: "agent" },
} satisfies Meta<typeof TaskKindTag>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Icons: Story = {
  render: () => (
    <Row>
      <TaskKindIcon kind="script" size="sm" />
      <TaskKindIcon kind="script" />
      <TaskKindIcon kind="script" size="lg" />
      <TaskKindIcon kind="agent" size="sm" />
      <TaskKindIcon kind="agent" />
      <TaskKindIcon kind="agent" size="lg" />
    </Row>
  ),
}

export const Tags: Story = {
  render: () => (
    <Row>
      <TaskKindTag kind="script" />
      <TaskKindTag kind="agent" />
    </Row>
  ),
}

export const LongLabel: Story = {
  render: () => (
    <Narrow width={120}>
      <TaskKindTag kind="agent" label={text.long} />
      <TaskKindTag kind="script" label={text.unbroken} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Row>
        <TaskKindTag kind="script" label="نص برمجي" />
        <TaskKindTag kind="agent" label="وكيل ذكي" />
      </Row>
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <Row>
        <TaskKindIcon kind="script" />
        <TaskKindIcon kind="agent" />
        <TaskKindTag kind="script" />
        <TaskKindTag kind="agent" />
      </Row>
    </LookGrid>
  ),
}
