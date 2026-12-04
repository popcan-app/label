import { LookGrid, Narrow, many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { Empty } from "../empty"
import { TaskTimeline, type TaskStep } from "./task-timeline"

const steps: TaskStep[] = [
  { id: "1", title: "Opening Parcelo", status: "done", detail: "launch app=Parcelo", time: "14:00" },
  { id: "2", title: "Reading 3 active parcels", status: "done", detail: "read list=parcels", time: "14:00" },
  {
    id: "3",
    title: "Parcel EX-2041 arrives today 16:00–18:00",
    status: "running",
    detail: 'tap text="EX-2041"',
    time: "14:01",
    tool: { name: "ui.tap", status: "running", summary: "EX-2041", args: { text: "EX-2041" } },
  },
  { id: "4", title: "Adding a calendar reminder for 15:00", status: "pending", detail: "intent=calendar.insert" },
  { id: "5", title: "Posting a note to Inbox", status: "pending", detail: "notify owner" },
]

const meta = {
  title: "Components/Agent/TaskTimeline",
  component: TaskTimeline,
  args: { steps, onShowEarlier: fn() },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof TaskTimeline>

export default meta
type Story = StoryObj<typeof meta>

const empty = <Empty title="No steps yet" description="Steps show up here once the run starts." />

export const Running: Story = {}

export const Failed: Story = {
  args: {
    steps: [
      steps[0]!,
      steps[1]!,
      {
        id: "3",
        title: "Opening parcel EX-2041",
        status: "failed",
        detail: 'tap text="EX-2041"',
        error: "Parcelo showed a sign-in screen. The agent asked for help in Inbox.",
        tool: { name: "ui.tap", status: "error", error: "Element not found", args: { text: "EX-2041" } },
      },
      { id: "4", title: "Adding a calendar reminder", status: "skipped" },
    ],
  },
}

export const Done: Story = {
  args: {
    steps: steps.map((step): TaskStep => ({ id: step.id, title: step.title, detail: step.detail, status: "done" })),
  },
}

export const ManyCapped: Story = {
  args: {
    maxSteps: 8,
    steps: many(60, (index): TaskStep => ({
      id: `s${index}`,
      title: `Step ${index + 1}`,
      status: "done",
      time: "14:00",
    })),
  },
}

export const NoSteps: Story = { args: { steps: [], empty } }

export const HostileText: Story = {
  args: {
    steps: [
      {
        id: "h",
        title: "<img src=x onerror=alert(1)>",
        status: "done",
        detail: "\u202eexe.gnp",
        error: "<script>alert(1)</script>",
      },
    ],
  },
}

export const LongText: Story = {
  args: { steps: [{ id: "l", title: text.long, status: "running", detail: text.unbroken, error: text.unbroken }] },
  render: (args) => (
    <Narrow width={220}>
      <TaskTimeline {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    steps: [
      { id: "r1", title: "فتح التطبيق", status: "done" },
      { id: "r2", title: "قراءة الطرود", status: "running" },
    ],
  },
  render: (args) => (
    <div dir="rtl">
      <TaskTimeline {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <TaskTimeline {...args} />
    </LookGrid>
  ),
}
