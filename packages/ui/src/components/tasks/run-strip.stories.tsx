import { LookGrid, many, Narrow } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { RunStrip, type RunStripRun } from "./run-strip"

const pattern = "oooooooofooooooooooooooooooofoor"
const codes = { o: "done", f: "failed", s: "skipped", r: "running", w: "waiting", q: "queued", c: "cancelled" } as const

function runsFrom(source: string): RunStripRun[] {
  return Array.from({ length: source.length }, (_, i) => source.charAt(i)).map((code, i) => ({
    id: `r${i}`,
    status: codes[code as keyof typeof codes] ?? "done",
    label: `Run #${180 + i}`,
  }))
}

const meta = {
  title: "Components/Tasks/RunStrip",
  component: RunStrip,
  args: { runs: runsFrom(pattern), label: "Last runs" },
} satisfies Meta<typeof RunStrip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const EveryStatus: Story = { args: { runs: runsFrom("ofsrwqc") } }

export const Selectable: Story = {
  args: { runs: runsFrom("ooofoor"), selectedId: "r3", onSelect: fn() },
}

export const Capped: Story = {
  args: {
    runs: many(200, (i) => ({ id: `r${i}`, status: i % 9 === 0 ? "failed" : "done", label: `Run ${i}` })),
    maxRuns: 20,
  },
}

export const Zero: Story = { args: { runs: [] } }

export const Narrowed: Story = {
  render: (args) => (
    <Narrow width={100}>
      <RunStrip {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <RunStrip {...args} label="آخر التشغيلات" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <RunStrip {...args} />
      <RunStrip {...args} runs={runsFrom("ooofoor")} onSelect={fn()} />
    </LookGrid>
  ),
}
