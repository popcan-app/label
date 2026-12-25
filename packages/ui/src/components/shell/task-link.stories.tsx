import { LookGrid, repeatedLandmarks, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { SourceList, SourceListGroup } from "../source-list"
import { TaskGroup, TaskLink } from "./task-link"

const rows = (
  <>
    <TaskLink title="Order the usual groceries" state="live" onClick={fn()} selected />
    <TaskLink title="Pay the electricity bill" state="waiting" onClick={fn()} />
    <TaskLink title="Greenleaf: activate promos" state="failed" onClick={fn()} />
    <TaskLink title="Find a train for Friday" state="done" onClick={fn()} />
  </>
)

const meta = {
  title: "Components/TaskLink",
  component: TaskLink,
  subcomponents: { TaskGroup },
  args: { title: "Pay the electricity bill", state: "waiting", onClick: fn() },
  render: (args) => (
    <SourceListGroup>
      <TaskLink {...args} />
    </SourceListGroup>
  ),
  decorators: [
    (Story) => (
      <div className="w-66 rounded-xl bg-sidebar p-2">
        <SourceList label="Tasks">{Story()}</SourceList>
      </div>
    ),
  ],
} satisfies Meta<typeof TaskLink>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const States: Story = {
  render: () => (
    <TaskGroup onNew={fn()} onViewAll={fn()}>
      {rows}
    </TaskGroup>
  ),
}

export const Detailed: Story = {
  render: () => (
    <SourceListGroup>
      <TaskLink detailed title="Order the usual groceries" state="live" time="Now" onClick={fn()} />
      <TaskLink detailed title="Pay the electricity bill" state="waiting" time="14:20" onClick={fn()} />
      <TaskLink detailed title="Greenleaf: activate promos" state="failed" time="09:05" onClick={fn()} />
      <TaskLink detailed title="Find a train for Friday" state="done" time="Yesterday" onClick={fn()} />
    </SourceListGroup>
  ),
}

export const Links: Story = { args: { href: "#task" } }

export const NoTasks: Story = { render: () => <TaskGroup onNew={fn()} onViewAll={fn()} /> }

export const LongText: Story = {
  render: () => (
    <SourceListGroup>
      <TaskLink title={text.long} state="live" onClick={fn()} />
      <TaskLink detailed title={text.unbroken} state="waiting" time="14:20" onClick={fn()} />
    </SourceListGroup>
  ),
}

export const RightToLeft: Story = {
  ...States,
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
}

export const LargeText: Story = { ...States, globals: { density: "large" } }

export const Looks: Story = {
  parameters: repeatedLandmarks,
  render: () => (
    <LookGrid>
      <TaskGroup onNew={fn()} onViewAll={fn()}>
        {rows}
      </TaskGroup>
    </LookGrid>
  ),
}
