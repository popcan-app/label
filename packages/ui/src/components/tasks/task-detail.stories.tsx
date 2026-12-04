import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Play, Smartphone } from "lucide-react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { Switch } from "../switch"
import { Tag } from "../tag"
import { RunStrip } from "./run-strip"
import { TaskDetail } from "./task-detail"

const facts = [
  { label: "Schedule", value: "Every 2 hours, 08:00–20:00" },
  { label: "Next run", value: "Today 16:00" },
  { label: "Agent", value: "Built-in agent" },
  { label: "Risky steps", value: "Ask me in Inbox" },
  { label: "Budget today", value: "$0.42 of $2.00" },
  { label: "Last run", value: "Today 14:00 · 2m 40s" },
]

const deviceTag = (
  <Tag>
    <Smartphone aria-hidden />
    <span className="min-w-0 truncate">Daily phone</span>
  </Tag>
)

const actions = (
  <>
    <Switch aria-label="Enabled" defaultChecked />
    <Button variant="agent" onClick={fn()}>
      <Play aria-hidden />
      <span className="truncate">Run now</span>
    </Button>
  </>
)

const stripRuns = many(14, (i) => ({
  id: `r${i}`,
  status: i === 6 ? ("failed" as const) : ("done" as const),
  label: `Run ${i}`,
}))

const strip = <RunStrip label="Last runs" runs={stripRuns} />

const meta = {
  title: "Components/Tasks/TaskDetail",
  component: TaskDetail,
  args: {
    name: "Track parcels and remind me",
    kind: "agent",
    status: "running",
    tags: deviceTag,
    actions,
    facts,
    factsLabel: "Details",
  },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof TaskDetail>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Script: Story = {
  args: {
    name: "Morning promos",
    kind: "script",
    status: "done",
    facts: [{ label: "Skill", value: "greenleaf/activate-promos.ts", mono: true }],
  },
}

export const WithRuns: Story = { args: { children: strip } }

export const NoFacts: Story = { args: { facts: [], status: undefined, actions: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={280}>
      <TaskDetail
        {...args}
        name={text.unbroken}
        statusLabel={text.long}
        facts={[
          { label: text.long, value: text.unbroken },
          { label: "Note", value: text.long },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <TaskDetail
        {...args}
        name="تتبع الطرود"
        kindLabel="وكيل ذكي"
        statusLabel="قيد التشغيل"
        facts={[{ label: "الجدول", value: "كل ساعتين" }]}
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <TaskDetail {...args} actions={undefined} />
    </LookGrid>
  ),
}
