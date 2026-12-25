import {
  ArtifactList,
  BottomPanel,
  Button,
  CodeEditor,
  CommitList,
  DevelopFrame,
  DevelopSide,
  DeviceStage,
  diffLines,
  EditorTabs,
  GitPanel,
  InspectorGroup,
  KeyValueList,
  KeyValueRow,
  OutputLog,
  ProblemList,
  problemsToDiagnostics,
  RunList,
  SkillReview,
  StageBadge,
  type BottomPanelTab,
  type CodeProblem,
  type DevelopPart,
  type GitChange,
  type OutputLine,
  type RunSummary,
  type SkillArtifact,
  type SkillCommit,
} from "@popcan/ui"
import { sampleApp, SampleScreen } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Play } from "lucide-react"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"
import { QuietPage } from "./content"

type Side = "phone" | "changes" | "skill"

const promos = "greenleaf/activate-promos.ts"
const budget = "greenleaf/budget.ts"

const sources: Record<string, string> = {
  [promos]: `import { skill, ui } from "@popcan/skill"

export default skill({ name: "Greenleaf: activate promos" }, async ({ device }) => {
  await device.launch("com.example.greenleaf")
  const promos = await ui.findAll({ text: "Activate" })
  for (const promo of promos) await ui.tap(promo)
  return { done: promos.length }
})`,
  [budget]: `import { skill } from "@popcan/skill"

export default skill({ name: "Greenleaf: budget" }, async ({ receipts }) => {
  const all = await receipts.list()
  return { total: all.reduce((sum, r) => sum + r.total, 0) }
})`,
}

const problems: CodeProblem[] = [
  {
    id: "p1",
    file: budget,
    line: 5,
    column: 49,
    severity: "warning",
    message: "'r.total' may be null for receipts paid with points.",
  },
]

const runs: RunSummary[] = [
  { id: "42", label: "#42", device: "You", startedText: "Just now", durationMs: null, result: "running" },
  { id: "41", label: "#41", device: "Schedule", startedText: "Today 08:00", durationMs: 58_000, result: "failed" },
  { id: "40", label: "#40", device: "Agent", startedText: "Yesterday 14:02", durationMs: 72_000, result: "ok" },
]

const lines: OutputLine[] = [
  { id: "1", time: "14:20:02", text: "launch com.example.greenleaf" },
  { id: "2", time: "14:20:05", text: 'tap "Activate", Double points on dairy' },
  { id: "3", time: "14:20:22", text: "element not visible, trying again", level: "warn" },
]

const changes: GitChange[] = [
  { path: promos, status: "modified" },
  { path: budget, status: "added" },
]

const commits: SkillCommit[] = [
  {
    hash: "a1c9e2f",
    message: "Skip promos that need a coupon code",
    author: "Agent",
    authorKind: "agent",
    timeText: "Today 14:05",
    pushed: false,
  },
]

const artifacts: SkillArtifact[] = [
  { id: "last", name: "last-run.json", sizeBytes: 96, savedText: "Today 14:02", description: "{ done: 6 }" },
]

const reviewLines = diffLines(
  sources[promos] ?? "",
  (sources[promos] ?? "").replace("of promos", "of promos.slice(0, 20)"),
).lines

const runAction = (
  <Button variant="neutral" onClick={fn()}>
    <Play aria-hidden />
    <span className="truncate">Run</span>
  </Button>
)

const output = <OutputLog label="Output" lines={lines} live />

const takeOver = (
  <Button size="sm" variant="flat" onClick={fn()}>
    Take over
  </Button>
)

const badge = <StageBadge driver="agent" activity="is tapping" action={takeOver} />

const phone = (
  <DeviceStage look="quiet" label="Phone screen" outline="agent" badge={badge}>
    <SampleScreen paint={sampleApp("fjord").paint} title="Greenleaf Market" />
  </DeviceStage>
)

const skill = (
  <>
    <InspectorGroup title="About">
      <KeyValueList>
        <KeyValueRow label="App" value="Greenleaf Market 7.4.1" />
        <KeyValueRow label="Schedule" value="Every day, 08:00" />
        <KeyValueRow label="Uses from Stash" value="greenleaf-login" mono />
      </KeyValueList>
    </InspectorGroup>
    <InspectorGroup title="Kept between runs">
      <ArtifactList label="Kept between runs" artifacts={artifacts} onOpen={fn()} />
    </InspectorGroup>
  </>
)

const panelReset = 208
const sideReset = 304

function DevelopPage({
  startPart = "editor",
  startSide = "phone",
  startTab = "runs",
  startOpen = true,
  startReview = false,
}: {
  startPart?: DevelopPart
  startSide?: Side
  startTab?: BottomPanelTab
  startOpen?: boolean
  startReview?: boolean
}) {
  const [part, setPart] = useState(startPart)
  const [open, setOpen] = useState(startOpen)
  const [bottom, setBottom] = useState(startTab)
  const [beside, setBeside] = useState<string>(startSide)
  const [height, setHeight] = useState(panelReset)
  const [width, setWidth] = useState(sideReset)
  const [tabs, setTabs] = useState([promos, budget])
  const [file, setFile] = useState(promos)
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [message, setMessage] = useState("Skip promos that need a coupon code")
  const [review, setReview] = useState(startReview)

  const editor = useMemo(() => {
    const source = edits[file] ?? sources[file] ?? ""
    return (
      <>
        <EditorTabs
          label="Open files"
          tabs={tabs.map((path) => ({
            id: path,
            label: path.split("/")[1] ?? path,
            title: path,
            dirty: edits[path] !== undefined,
          }))}
          value={file}
          onValueChange={setFile}
          onClose={(path) => {
            const rest = tabs.filter((tab) => tab !== path)
            const next = rest.length > 0 ? rest : [promos]
            setTabs(next)
            if (!next.includes(file)) setFile(next[0] ?? promos)
          }}
          actions={runAction}
        />
        {review ? (
          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4">
            <SkillReview
              headingLevel={2}
              title="Stop after 20 promos"
              file={promos}
              lines={reviewLines}
              meta="Agent · Today 14:05"
              onApprove={() => setReview(false)}
              onReject={() => setReview(false)}
            />
          </div>
        ) : (
          <CodeEditor
            key={file}
            ariaLabel={`Source of ${file}`}
            value={source}
            onChange={(next) => setEdits((all) => ({ ...all, [file]: next }))}
            onSave={() => setEdits(({ [file]: _saved, ...rest }) => rest)}
            diagnostics={problemsToDiagnostics(
              source,
              problems.filter((problem) => problem.file === file),
            )}
            className="min-h-0 flex-1"
          />
        )}
      </>
    )
  }, [edits, file, tabs, review])

  const runList = useMemo(
    () => <RunList label="Runs" headers={{ device: "Started by" }} runs={runs} onOpen={() => setBottom("output")} />,
    [],
  )
  const problemList = useMemo(
    () => (
      <ProblemList
        label="Problems"
        problems={problems}
        onSelect={() => {
          setTabs((all) => (all.includes(budget) ? all : [...all, budget]))
          setFile(budget)
          setPart("editor")
        }}
      />
    ),
    [],
  )
  const panel = useMemo(
    () => (
      <BottomPanel
        label="Runs and output"
        value={bottom}
        onValueChange={setBottom}
        open={open}
        onOpenChange={setOpen}
        runs={runList}
        output={output}
        problems={problemList}
        problemCount={problems.length}
      />
    ),
    [bottom, open, runList, problemList],
  )
  const side = useMemo(
    () => (
      <DevelopSide
        label="Phone and changes"
        value={beside}
        onValueChange={setBeside}
        tabs={[
          { id: "phone", label: "Phone", content: phone },
          {
            id: "changes",
            label: "Changes",
            count: changes.length,
            countLabel: `${changes.length} changed files`,
            content: (
              <>
                <InspectorGroup>
                  <GitPanel
                    branch="main"
                    ahead={1}
                    changes={changes}
                    message={message}
                    onMessageChange={setMessage}
                    onCommit={fn()}
                    onPush={fn()}
                    onOpenChange={(path) => {
                      setTabs((all) => (all.includes(path) ? all : [...all, path]))
                      setFile(path)
                      setPart("editor")
                    }}
                  />
                </InspectorGroup>
                <InspectorGroup title="History">
                  <CommitList label="History" commits={commits} onSelect={fn()} />
                </InspectorGroup>
              </>
            ),
          },
          { id: "skill", label: "Skill", content: skill },
        ]}
      />
    ),
    [beside, message],
  )
  const openFile = (path: string) => {
    if (sources[path] === undefined) return
    setTabs((all) => (all.includes(path) ? all : [...all, path]))
    setFile(path)
    setPart("editor")
  }
  return (
    <QuietPage mode="develop" page={file} onPage={openFile}>
      <div className="relative h-full min-w-0">
        <h1 className="sr-only">Develop</h1>
        <DevelopFrame
          part={part}
          onPartChange={setPart}
          panelOpen={open}
          onPanelOpenChange={setOpen}
          panelSize={{ value: height, onValueChange: setHeight, resetValue: panelReset }}
          sideSize={{ value: width, onValueChange: setWidth, resetValue: sideReset }}
          editor={editor}
          panel={panel}
          side={side}
        />
      </div>
    </QuietPage>
  )
}

const meta = {
  title: "Pages/Develop",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <DevelopPage /> }

export const Changes: Story = { render: () => <DevelopPage startSide="changes" startTab="output" /> }

export const Problems: Story = { render: () => <DevelopPage startSide="skill" startTab="problems" /> }

export const PanelClosed: Story = { render: () => <DevelopPage startOpen={false} /> }

export const Review: Story = { render: () => <DevelopPage startReview startSide="changes" /> }

export const PhonePart: Story = { render: () => <DevelopPage startPart="side" /> }
