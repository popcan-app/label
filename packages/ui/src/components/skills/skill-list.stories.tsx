import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { SkillList, type SkillSummary } from "./skill-list"

const skills: SkillSummary[] = [
  { id: "promos", name: "Greenleaf: activate promos", folder: "greenleaf", scheduleText: "08:00 daily", lastRun: "ok" },
  { id: "login", name: "Greenleaf: log in", folder: "greenleaf", lastRun: "failed" },
  { id: "parcels", name: "Track parcels", folder: "parcelo", lastRun: "running" },
  { id: "backup", name: "Daily backup", description: "Copies photos to the shared folder" },
]

const meta = {
  title: "Components/Skills/SkillList",
  component: SkillList,
  args: { label: "Skills", skills, selectedId: "promos", onSelect: fn() },
  decorators: [(Story) => <div className="w-72 max-w-full">{Story()}</div>],
} satisfies Meta<typeof SkillList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

function SkillListDemo() {
  const [selected, setSelected] = useState("login")
  return <SkillList label="Skills" skills={skills} selectedId={selected} onSelect={setSelected} />
}

export const Interactive: Story = { render: () => <SkillListDemo /> }

export const Loading: Story = { args: { loading: true } }

export const LoadFailed: Story = { args: { error: "The skills repository could not be read.", onRetry: fn() } }

export const Empty: Story = { args: { skills: [] } }

export const ManyWithMore: Story = {
  args: {
    skills: many(30, (index) => ({ id: String(index), name: `Skill ${index + 1}`, folder: "generated" })),
    hasMore: true,
    onLoadMore: fn(),
  },
}

export const LongText: Story = {
  args: { skills: [{ id: "x", name: text.long, folder: text.unbroken, lastRun: "failed" }], selectedId: "x" },
  render: (args) => (
    <Narrow width={200}>
      <SkillList {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: {
    skills: [{ id: "a", name: "تفعيل العروض", folder: "greenleaf", lastRun: "ok" }],
    selectedId: "a",
    resultLabels: { ok: "نجح" },
  },
  render: (args) => (
    <div dir="rtl">
      <SkillList {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SkillList {...args} />
    </LookGrid>
  ),
}
