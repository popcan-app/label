import { LookGrid, Narrow, SampleScreen, sampleApp, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Play } from "lucide-react"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"
import { Button } from "../button"
import { DeviceStage } from "../device/device-stage"
import { BottomPanel, OutputLog, ProblemList, type BottomPanelTab } from "./bottom-panel"
import type { CodeProblem } from "./code-model"
import { CodeEditor } from "./code-editor"
import { DevelopFrame, DevelopSide, type DevelopFrameMode, type DevelopPart } from "./develop-frame"
import { EditorTabs } from "./editor-tabs"
import { GitPanel } from "./git-panel"
import { RunList, type RunSummary } from "./run-list"

const source = `export default skill({ name: "Activate promos" }, async ({ device }) => {
  await device.launch("com.example.greenleaf")
})`

const runs: RunSummary[] = [
  { id: "41", label: "#41", device: "You", startedText: "Today 14:02", durationMs: 72_000, result: "ok" },
  { id: "40", label: "#40", device: "Schedule", startedText: "Today 08:00", durationMs: 58_000, result: "failed" },
]

const problems: CodeProblem[] = [
  { id: "p1", file: "budget.ts", line: 2, column: 9, severity: "warning", message: "'r.total' may be null." },
]

const runAction = (
  <Button size="sm" onClick={fn()}>
    <Play aria-hidden />
    <span className="truncate">Run</span>
  </Button>
)

const output = <OutputLog label="Output" lines={[{ id: "1", time: "14:02:01", text: "done = 6" }]} />

const phone = (
  <DeviceStage look="quiet" label="Phone screen">
    <SampleScreen paint={sampleApp("fjord").paint} title="Greenleaf Market" />
  </DeviceStage>
)

const changes = (
  <div className="p-3">
    <GitPanel
      branch="main"
      ahead={1}
      changes={[{ path: "greenleaf/budget.ts", status: "added" }]}
      message=""
      onMessageChange={fn()}
      onCommit={fn()}
      onPush={fn()}
    />
  </div>
)

const side = (
  <DevelopSide
    label="Phone and changes"
    tabs={[
      { id: "phone", label: "Phone", content: phone },
      { id: "changes", label: "Changes", count: 1, countLabel: "1 changed file", content: changes },
    ]}
  />
)

function Whole({
  mode,
  startPart = "editor",
  startOpen = true,
  file = "activate-promos.ts",
}: {
  mode?: DevelopFrameMode
  startPart?: DevelopPart
  startOpen?: boolean
  file?: string
}) {
  const [part, setPart] = useState(startPart)
  const [open, setOpen] = useState(startOpen)
  const [tab, setTab] = useState<BottomPanelTab>("runs")
  const [height, setHeight] = useState(208)
  const [width, setWidth] = useState(304)
  const editor = useMemo(
    () => (
      <>
        <EditorTabs
          label="Open files"
          tabs={[
            { id: "a", label: file, dirty: true },
            { id: "b", label: "budget.ts" },
          ]}
          value="a"
          onValueChange={fn()}
          onClose={fn()}
          actions={runAction}
        />
        <CodeEditor ariaLabel="Source" value={source} className="min-h-0 flex-1" />
      </>
    ),
    [file],
  )
  const runList = useMemo(
    () => <RunList label="Runs" headers={{ device: "Started by" }} runs={runs} onOpen={() => setTab("output")} />,
    [],
  )
  const problemList = useMemo(
    () => <ProblemList label="Problems" problems={problems} onSelect={() => setPart("editor")} />,
    [],
  )
  const panel = useMemo(
    () => (
      <BottomPanel
        label="Runs and output"
        value={tab}
        onValueChange={setTab}
        open={open}
        onOpenChange={setOpen}
        runs={runList}
        output={output}
        problems={problemList}
        problemCount={problems.length}
      />
    ),
    [tab, open, runList, problemList],
  )
  return (
    <DevelopFrame
      mode={mode}
      part={part}
      onPartChange={setPart}
      panelOpen={open}
      onPanelOpenChange={setOpen}
      panelSize={{ value: height, onValueChange: setHeight, resetValue: 208 }}
      sideSize={{ value: width, onValueChange: setWidth, resetValue: 304 }}
      editor={editor}
      panel={panel}
      side={side}
    />
  )
}

const meta = {
  title: "Components/Skills/DevelopFrame",
  component: DevelopFrame,
  subcomponents: { DevelopSide },
  args: { editor: null, panel: null, side: null },
} satisfies Meta<typeof DevelopFrame>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div className="h-160">
      <Whole />
    </div>
  ),
}

export const PanelClosed: Story = {
  render: () => (
    <div className="h-160">
      <Whole startOpen={false} />
    </div>
  ),
}

export const OnePart: Story = {
  render: () => (
    <div className="h-120">
      <Whole mode="narrow" />
    </div>
  ),
}

export const OnePartRuns: Story = {
  render: () => (
    <div className="h-120">
      <Whole mode="narrow" startPart="panel" />
    </div>
  ),
}

export const OnePartPhone: Story = {
  render: () => (
    <div className="h-160">
      <Whole mode="narrow" startPart="side" />
    </div>
  ),
}

export const LongText: Story = {
  render: () => (
    <Narrow width={260}>
      <div className="h-120">
        <Whole mode="narrow" file={`${text.unbroken}.ts`} />
      </div>
    </Narrow>
  ),
}

export const LargeText: Story = {
  render: () => (
    <div data-density="large" className="h-160">
      <Whole />
    </div>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" className="h-160">
      <Whole />
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <div className="h-120">
        <Whole mode="narrow" />
      </div>
    </LookGrid>
  ),
}
