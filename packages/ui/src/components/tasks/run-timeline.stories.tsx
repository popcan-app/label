import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { RunTimeline, type RunStep } from "./run-timeline"

const start = Date.UTC(2026, 11, 4, 12, 0)

const steps: RunStep[] = [
  {
    id: "1",
    label: "Opening Parcelo",
    detail: "launch app=Parcelo",
    status: "done",
    startedAt: start,
    durationMs: 4_000,
  },
  {
    id: "2",
    label: "Reading 3 active parcels",
    detail: "read list=parcels",
    status: "done",
    startedAt: start + 4_000,
    durationMs: 12_000,
  },
  {
    id: "3",
    label: "Parcel EX-2041 arrives today 16:00–18:00",
    detail: 'tap text="EX-2041"',
    status: "done",
    startedAt: start + 16_000,
    durationMs: 3_000,
  },
  {
    id: "4",
    label: "Adding a calendar reminder for 15:00",
    detail: "intent=calendar.insert",
    status: "current",
    startedAt: start + 19_000,
  },
  { id: "5", label: "Posting a note to Inbox", detail: "notify owner", status: "pending" },
]

const failed: RunStep[] = [
  { id: "1", label: "Opening Parcelo", status: "done", startedAt: start, durationMs: 4_000 },
  { id: "2", label: "Reading 3 active parcels", status: "done", startedAt: start + 4_000, durationMs: 9_000 },
  {
    id: "3",
    label: "Parcelo showed a sign-in screen",
    detail: 'tap text="EX-2041"',
    status: "failed",
    startedAt: start + 13_000,
    durationMs: 2_000,
  },
  { id: "4", label: "Adding a calendar reminder", status: "skipped" },
]

const meta = {
  title: "Components/Tasks/RunTimeline",
  component: RunTimeline,
  args: { steps, offsetMinutes: 120 },
  decorators: [(Story) => <div className="max-w-xs">{Story()}</div>],
} satisfies Meta<typeof RunTimeline>

export default meta
type Story = StoryObj<typeof meta>

export const Running: Story = {}

export const Failed: Story = { args: { steps: failed } }

export const Empty: Story = { args: { steps: [], emptyText: "No steps yet." } }

export const Many: Story = {
  args: {
    steps: many(80, (i) => ({
      id: String(i),
      label: `Step ${i + 1}`,
      status: i === 79 ? "current" : "done",
      startedAt: start + i * 5_000,
      durationMs: 5_000,
    })),
    maxSteps: 12,
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <RunTimeline
        {...args}
        steps={[
          { id: "1", label: text.long, detail: text.unbroken, status: "done", startedAt: start, durationMs: 7_200_000 },
          { id: "2", label: text.unbroken, status: "current" },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <RunTimeline
        {...args}
        steps={[
          {
            id: "1",
            label: "فتح التطبيق",
            detail: "launch app=Parcelo",
            status: "done",
            startedAt: start,
            durationMs: 4_000,
          },
          { id: "2", label: "قراءة الطرود", status: "current", startedAt: start + 4_000 },
        ]}
      />
    </div>
  ),
}

export const Steps: Story = { args: { variant: "steps" } }

export const StepsFailed: Story = { args: { variant: "steps", steps: failed } }

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <RunTimeline {...args} />
    </LookGrid>
  ),
}
