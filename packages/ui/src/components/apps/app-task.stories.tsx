import { LookGrid, many, Narrow, sampleAppSkills, sampleTaskSteps, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import type { RunStep } from "../tasks/run-timeline"
import { AppSkillCard, AppTaskCard, TellAgent } from "./app-task"

function Tell() {
  const [value, setValue] = useState("")
  return <TellAgent value={value} onValueChange={setValue} onSend={fn()} />
}

const meta = {
  title: "Components/Apps/AppTask",
  component: AppTaskCard,
  args: {
    title: "Weekly groceries",
    note: "Started by you at 9:30",
    steps: sampleTaskSteps,
    composer: <Tell />,
    onStop: fn(),
  },
} satisfies Meta<typeof AppTaskCard>

const tell = <Tell />

export default meta
type Story = StoryObj<typeof meta>

const skills = <AppSkillCard app="Attic" skills={sampleAppSkills} onRun={fn()} composer={tell} />

export const Running: Story = {}

export const Next: Story = {
  args: {
    title: "Check in for the flight",
    note: "Starts by itself in about 2 min",
    steps: sampleTaskSteps.map(({ id, label }) => ({ id, label, status: "pending" })),
    composer: undefined,
    onStart: fn(),
  },
}

export const Failed: Story = {
  args: {
    steps: [
      { id: "1", label: "Open the app", status: "done" },
      { id: "2", label: "Sign in", detail: "The bank did not answer", status: "failed" },
      { id: "3", label: "Read the balance", status: "skipped" },
    ],
  },
}

export const Stopping: Story = { args: { stopping: true } }

export const ManySteps: Story = {
  args: {
    steps: many<RunStep>(40, (index) => ({
      id: String(index),
      label: `Step ${index + 1}`,
      status: index < 12 ? "done" : index === 12 ? "current" : "pending",
    })),
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow>
      <AppTaskCard
        {...args}
        title={text.long}
        note={text.unbroken}
        steps={[{ id: "1", label: text.long, detail: text.unbroken, status: "current" }]}
      />
    </Narrow>
  ),
}

export const Skills: Story = { render: () => skills }

export const SkillStarting: Story = {
  render: () => <AppSkillCard app="Attic" skills={sampleAppSkills} onRun={fn()} running="ask" />,
}

export const SkillsLoading: Story = { render: () => <AppSkillCard app="Attic" skills={[]} loading onRun={fn()} /> }

export const NoSkills: Story = {
  render: () => <AppSkillCard app="Shiftly" skills={[]} onRun={fn()} onTeach={fn()} composer={tell} />,
}

export const SkillsDisabled: Story = {
  render: () => (
    <AppSkillCard app="Cabby" skills={sampleAppSkills} onRun={fn()} disabledReason="Turn the app on first" />
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="grid gap-3">
      <AppTaskCard {...args} />
      {skills}
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <AppTaskCard {...args} />
    </LookGrid>
  ),
}
