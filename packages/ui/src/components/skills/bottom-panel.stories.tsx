import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Decorator, Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { BottomPanel, OutputLog, ProblemList, type OutputLine } from "./bottom-panel"
import type { CodeProblem } from "./code-model"
import { RunList, type RunSummary } from "./run-list"

const runs: RunSummary[] = [
  { id: "41", label: "#41", device: "Phone 6.1″", startedText: "Today 14:02", durationMs: 72_000, result: "ok" },
  {
    id: "40",
    label: "#40",
    device: "Phone 6.1″",
    startedText: "Today 08:00",
    durationMs: 58_000,
    result: "failed",
  },
  { id: "39", label: "#39", device: "Daily", startedText: "Yesterday 08:00", durationMs: 63_000, result: "ok" },
]

const lines: OutputLine[] = [
  { id: "1", time: "14:02:01", text: "launch com.example.greenleaf" },
  { id: "2", time: "14:02:04", text: "tap text=Offers" },
  { id: "3", time: "14:02:06", text: "promos.found = 7" },
  { id: "4", time: "14:02:31", text: "tap failed: element not visible (promo 7)", level: "warn" },
  { id: "5", time: "14:02:31", text: "artifact saved: failed-promo.png" },
  { id: "6", time: "14:03:13", text: "done = 6" },
]

const problems: CodeProblem[] = [
  {
    id: "p1",
    file: "greenleaf/activate-promos.ts",
    line: 9,
    column: 26,
    severity: "error",
    message: "Property 'findAll' does not exist on type 'Ui'",
  },
  {
    id: "p2",
    file: "greenleaf/activate-promos.ts",
    line: 12,
    severity: "warning",
    message: "'done' is reassigned but never read",
  },
]

const runsBody = <RunList label="Runs" runs={runs} onOpen={fn()} />
const outputBody = <OutputLog label="Output" lines={lines} />
const problemsBody = <ProblemList label="Problems" problems={problems} onSelect={fn()} />
const noProblems = <ProblemList label="Problems" problems={[]} />
const noOutput = <OutputLog label="Output" lines={[]} />
const noRuns = <RunList label="Runs" runs={[]} />
const loadingRuns = <RunList label="Runs" runs={[]} loading />

const framed: Decorator = (Story, context) =>
  context.name === "All Looks" ? (
    Story()
  ) : (
    <div className="flex h-64 min-w-0 flex-col overflow-hidden rounded-xl shadow-card">{Story()}</div>
  )

const meta = {
  title: "Components/Skills/BottomPanel",
  component: BottomPanel,
  args: {
    label: "Bottom panel",
    runs: runsBody,
    output: outputBody,
    problems: problemsBody,
    problemCount: problems.length,
    onValueChange: fn(),
  },
  decorators: [framed],
} satisfies Meta<typeof BottomPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Runs: Story = {}

export const Output: Story = { args: { defaultValue: "output" } }

export const Problems: Story = { args: { defaultValue: "problems" } }

export const Empty: Story = { args: { runs: noRuns, output: noOutput, problems: noProblems, problemCount: 0 } }

export const Loading: Story = { args: { runs: loadingRuns } }

const flood = many(3000, (index) => ({ id: String(index), time: "14:02:01", text: `step ${index + 1}` }))
const floodBody = <OutputLog label="Output" lines={flood} maxLines={200} live />

export const OutputCapped: Story = { args: { defaultValue: "output", output: floodBody } }

const longLines: OutputLine[] = [
  { id: "l1", time: "14:02:01", text: text.long, level: "error" },
  { id: "l2", text: text.unbroken },
  { id: "l3", text: "<img src=x onerror=alert(1)> ‮txt.exe", level: "warn" },
]
const longBody = <OutputLog label="Output" lines={longLines} />
const longProblems = (
  <ProblemList
    label="Problems"
    problems={[{ id: "x", file: text.unbroken, line: 1, severity: "error", message: text.long }]}
    onSelect={fn()}
  />
)

export const Closable: Story = {
  args: { problemCount: 2 },
  render: function Closable(args) {
    const [open, setOpen] = useState(true)
    return <BottomPanel {...args} open={open} onOpenChange={setOpen} className={open ? "flex-1" : undefined} />
  },
}

export const Closed: Story = { args: { open: false, onOpenChange: fn(), problemCount: 2 } }

export const LongText: Story = {
  args: { defaultValue: "output", output: longBody, problems: longProblems, problemCount: 1 },
  render: (args) => (
    <Narrow width={280}>
      <BottomPanel {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  args: { tabLabels: { runs: "التشغيلات", output: "المخرجات", problems: "المشاكل" } },
  render: (args) => (
    <div dir="rtl" className="flex h-full flex-col">
      <BottomPanel {...args} className="flex-1" />
    </div>
  ),
}

export const AllLooks: Story = {
  args: { defaultValue: "problems" },
  render: (args) => (
    <LookGrid>
      <BottomPanel {...args} className="h-56" />
    </LookGrid>
  ),
}
