import {
  AppIcon,
  ArtifactList,
  BottomPanel,
  Button,
  CodeEditor,
  CommitList,
  EditorTabs,
  Empty,
  FileTree,
  GitPanel,
  IconButton,
  InspectorGroup,
  KeyValueList,
  KeyValueRow,
  diffLines,
  OutputLog,
  problemsToDiagnostics,
  ProblemList,
  RunList,
  RunResultPill,
  SegmentedControl,
  SegmentedControlItem,
  SkillReview,
  Tag,
  Textarea,
  type BottomPanelTab,
  type CodeProblem,
  type EditorTab,
  type FileTreeNode,
  type GitChange,
  type OutputLine,
  type PermissionItem,
  type RunSummary,
  type SkillArtifact,
  type SkillCommit,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { CircleCheck, FolderPlus, Play, Plus, Smartphone } from "lucide-react"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Side = "info" | "art" | "git"

const nodes: FileTreeNode[] = [
  {
    id: "greenleaf",
    name: "greenleaf",
    kind: "folder",
    children: [
      { id: "greenleaf/activate-promos.ts", name: "activate-promos.ts", kind: "file", status: "modified" },
      { id: "greenleaf/login.ts", name: "login.ts", kind: "file" },
      { id: "greenleaf/read-barcode.ts", name: "read-barcode.ts", kind: "file" },
      { id: "greenleaf/budget.ts", name: "budget.ts", kind: "file", status: "added" },
    ],
  },
  {
    id: "parcelo",
    name: "parcelo",
    kind: "folder",
    children: [{ id: "parcelo/track-parcels.ts", name: "track-parcels.ts", kind: "file" }],
  },
  {
    id: "system",
    name: "system",
    kind: "folder",
    children: [
      { id: "system/clear-notifications.ts", name: "clear-notifications.ts", kind: "file" },
      { id: "system/daily-backup.ts", name: "daily-backup.ts", kind: "file" },
      { id: "system/battery-report.ts", name: "battery-report.ts", kind: "file" },
    ],
  },
  {
    id: "lib",
    name: "lib",
    kind: "folder",
    children: [
      { id: "lib/ui.ts", name: "ui.ts", kind: "file" },
      { id: "lib/retry.ts", name: "retry.ts", kind: "file" },
    ],
  },
]

const skillCount = nodes.reduce((n, d) => n + (d.children?.length ?? 0), 0)

const promoSource = `import { skill, ui, vault, artifacts } from "@popcan/skill"

export default skill({
  name: "Greenleaf: activate promos",
  apps: ["com.example.greenleaf"],
  params: { maxPromos: 20 },
}, async ({ device, params, log }) => {
  await device.launch("com.example.greenleaf")
  const known = await artifacts.json("selectors", { offers: "text=Offers" })
  await ui.tap(known.offers)

  const promos = await ui.findAll({ text: "Activate" })
  log.count("promos.found", promos.length)

  let done = 0
  for (const p of promos.slice(0, params.maxPromos)) {
    try {
      await ui.tap(p)
      done++
    } catch (err) {
      await artifacts.screenshot("failed-promo")
    }
  }

  await artifacts.save("last-run", { done, total: promos.length })
  return { done }
})`

const reviewedSource = promoSource
  .replace("async ({ device, params, log })", "async ({ device, params, log, notify })")
  .replace(
    "  for (const p of promos.slice(0, params.maxPromos)) {",
    '  const free = promos.filter((p) => !p.text.includes("code"))\n  for (const p of free.slice(0, params.maxPromos)) {',
  )
  .replace("  return { done }", "  await notify(`Activated ${done} promos`)\n  return { done }")

const reviewLines = diffLines(promoSource, reviewedSource).lines

const reviewAdded: PermissionItem[] = [
  { id: "notify", label: "Send notifications", description: "Shows a message on your phone after a run" },
]

const reviewUnchanged: PermissionItem[] = [
  { id: "launch", label: "Launch apps" },
  { id: "tap", label: "Tap and type" },
  { id: "artifacts", label: "Save artifacts" },
]

const sampleProblems: CodeProblem[] = [
  {
    id: "p1",
    file: "greenleaf/activate-promos.ts",
    line: 12,
    column: 27,
    severity: "error",
    message: "Property 'findAll' does not exist on type 'Ui'.",
  },
  {
    id: "p2",
    file: "greenleaf/activate-promos.ts",
    line: 20,
    column: 14,
    severity: "warning",
    message: "'err' is declared but never used.",
  },
]

const noProblems: CodeProblem[] = []

function sourceOf(path: string) {
  if (path === "greenleaf/activate-promos.ts") return promoSource
  const name = (path.split("/")[1] ?? path).replace(".ts", "")
  return `import { skill } from "@popcan/skill"\n\nexport default skill({\n  name: "${name}",\n  apps: [],\n}, async ({ device }) => {\n  await device.home()\n})`
}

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
  { id: "38", label: "#38", device: "Daily", startedText: "Dec 2, 08:00", durationMs: 80_000, result: "ok" },
]

const output: OutputLine[] = [
  { id: "1", time: "14:02:01", text: "launch com.example.greenleaf" },
  { id: "2", time: "14:02:04", text: "tap text=Offers" },
  { id: "3", time: "14:02:06", text: "promos.found = 7" },
  { id: "4", time: "14:02:31", text: "tap failed: element not visible (promo 7)", level: "warn" },
  { id: "5", time: "14:02:31", text: "artifact saved: failed-promo.png" },
  { id: "6", time: "14:03:13", text: "done = 6" },
]

const artifacts: SkillArtifact[] = [
  {
    id: "selectors",
    name: "selectors.json",
    sizeBytes: 1229,
    savedText: "Dec 3, 22:10",
    description: "Selectors that worked last time",
  },
  {
    id: "last-run",
    name: "last-run.json",
    sizeBytes: 96,
    savedText: "Today 14:02",
    description: "{ done: 6, total: 7 }",
  },
  {
    id: "failed-promo",
    name: "failed-promo.png",
    sizeBytes: 90_112,
    savedText: "Today 14:03",
    description: "Screenshot when a tap failed",
  },
  {
    id: "offers-tree",
    name: "offers-tree.xml",
    sizeBytes: 34_816,
    savedText: "Dec 1, 09:15",
    description: "UI tree of the Offers tab",
  },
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
  {
    hash: "7f3d210",
    message: "Read selectors from artifacts",
    author: "You",
    authorKind: "person",
    timeText: "Dec 3, 22:12",
    pushed: true,
  },
  {
    hash: "e02b9aa",
    message: "Fix tap on the new Offers tab layout",
    author: "Agent",
    authorKind: "agent",
    timeText: "Dec 1, 09:20",
    pushed: true,
  },
  {
    hash: "4c81d07",
    message: "First version",
    author: "You",
    authorKind: "person",
    timeText: "Nov 28, 18:45",
    pushed: true,
  },
]

const changes: GitChange[] = [
  { path: "greenleaf/activate-promos.ts", status: "modified" },
  { path: "greenleaf/budget.ts", status: "added" },
]

function tabOf(path: string, dirty: boolean): EditorTab {
  return { id: path, label: path.split("/")[1] ?? path, title: path, dirty }
}

const lastRun = <RunResultPill result="ok" />

const runAction = (
  <Button size="sm" variant="agent" onClick={fn()}>
    <Play aria-hidden />
    <span className="truncate">Run on Phone</span>
  </Button>
)

const runsBody = <RunList label="Runs" runs={runs} onOpen={fn()} />

const outputBody = <OutputLog label="Output" lines={output} />

const problemsOk = (
  <Empty icon={<CircleCheck aria-hidden />} title="No problems" description="Type check passed at 14:05." />
)

const skillsStatus = <span className="tabular-nums">TypeScript 7 · {skillCount} skills · main</span>

const vaultSlug = <span className="font-mono text-xs text-foreground">greenleaf-login</span>

const usedBy = <span className="text-foreground">Morning promos</span>

function SkillInfo({ file }: { file: string }) {
  return (
    <>
      <InspectorGroup title="About">
        <KeyValueList>
          <KeyValueRow label="Name" value="Greenleaf: activate promos" />
          <KeyValueRow label="Entry" value={file} mono />
          <KeyValueRow label="Last run" value={lastRun} />
        </KeyValueList>
      </InspectorGroup>
      <InspectorGroup title="Runs for">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 rounded-lg border border-border bg-surface p-2.5">
          <Tag>
            <AppIcon name="Greenleaf Market" size="sm" />
            <span className="min-w-0 truncate">Greenleaf Market</span>
          </Tag>
          <Tag>
            <Smartphone aria-hidden />
            <span className="min-w-0 truncate">Any device</span>
          </Tag>
          <Button size="sm" variant="ghost" onClick={fn()}>
            <Plus aria-hidden />
            <span className="truncate">Add</span>
          </Button>
        </div>
      </InspectorGroup>
      <InspectorGroup title="Reads from the vault">
        <KeyValueList>
          <KeyValueRow label={vaultSlug} value="password" />
        </KeyValueList>
      </InspectorGroup>
      <InspectorGroup title="Description">
        <Textarea
          aria-label="Description"
          dir="auto"
          defaultValue="Opens the Offers tab and activates every promotion that does not need a coupon code."
        />
      </InspectorGroup>
      <InspectorGroup title="Used by">
        <KeyValueList>
          <KeyValueRow label={usedBy} value="task, 08:00 daily" />
        </KeyValueList>
      </InspectorGroup>
    </>
  )
}

function SkillInspector({ file, side, onSide }: { file: string; side: Side; onSide: (side: Side) => void }) {
  const [message, setMessage] = useState("Skip promos that need a coupon code")
  return (
    <div className="grid min-w-0 content-start">
      <div className="flex min-h-9.5 min-w-0 items-center border-b border-border px-3 py-1.5">
        <SegmentedControl aria-label="Inspector" value={side} onValueChange={(v) => onSide(v as Side)}>
          <SegmentedControlItem value="info">Skill</SegmentedControlItem>
          <SegmentedControlItem value="art">Artifacts</SegmentedControlItem>
          <SegmentedControlItem value="git">Git</SegmentedControlItem>
        </SegmentedControl>
      </div>
      {side === "info" && <SkillInfo file={file} />}
      {side === "art" && (
        <InspectorGroup>
          <p className="mb-1 text-sm text-muted-foreground">
            Saved between runs so an agent can see what changed when the skill breaks and fix it.
          </p>
          <ArtifactList label="Artifacts" artifacts={artifacts} onOpen={fn()} />
        </InspectorGroup>
      )}
      {side === "git" && (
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
              onOpenChange={fn()}
            />
          </InspectorGroup>
          <InspectorGroup title="History">
            <CommitList label="History" commits={commits} onSelect={fn()} />
          </InspectorGroup>
        </>
      )}
    </div>
  )
}

function SkillsPage({
  initialSide = "info",
  initialBottom = "runs",
  initialProblems = noProblems,
  initialReview = false,
}: {
  initialSide?: Side
  initialBottom?: BottomPanelTab
  initialProblems?: CodeProblem[]
  initialReview?: boolean
}) {
  const [file, setFile] = useState("greenleaf/activate-promos.ts")
  const [tabs, setTabs] = useState<string[]>(["greenleaf/activate-promos.ts", "greenleaf/budget.ts"])
  const [expanded, setExpanded] = useState<readonly string[]>(["greenleaf", "parcelo"])
  const [side, setSide] = useState<Side>(initialSide)
  const [bottom, setBottom] = useState<BottomPanelTab>(initialBottom)
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState<Record<string, string>>({})
  const [review, setReview] = useState(initialReview)
  const sourceAt = (path: string) => edits[path] ?? saved[path] ?? sourceOf(path)
  const dirty = (path: string) => edits[path] !== undefined && edits[path] !== (saved[path] ?? sourceOf(path))
  const source = sourceAt(file)
  const problems = useMemo(() => initialProblems.filter((p) => p.file === file), [initialProblems, file])
  const problemsBody = useMemo(
    () => <ProblemList label="Problems" problems={problems} onSelect={fn()} empty={problemsOk} />,
    [problems],
  )
  const diagnostics = useMemo(() => problemsToDiagnostics(source, problems), [source, problems])
  const open = (path: string) => {
    if (!path.includes("/")) return
    setFile(path)
    if (!tabs.includes(path)) setTabs([...tabs, path])
  }
  const close = (path: string) => {
    const rest = tabs.filter((t) => t !== path)
    const next = rest.length > 0 ? rest : ["greenleaf/activate-promos.ts"]
    setTabs(next)
    if (!next.includes(file)) setFile(next[0] ?? "greenleaf/activate-promos.ts")
  }
  const inspector = useMemo(() => <SkillInspector file={file} side={side} onSide={setSide} />, [file, side])
  return (
    <PageShell
      section="skills"
      title="Skills"
      subtitle="TypeScript, versioned in git"
      inspector={inspector}
      inspectorLabel="Skill"
      status={skillsStatus}
    >
      <div className="flex h-full min-h-0 min-w-0">
        <nav
          aria-label="Skill files"
          className="flex w-60 max-w-[40%] min-w-0 shrink-0 flex-col overflow-y-auto border-e border-border bg-background"
        >
          <div className="sticky top-0 z-10 flex min-h-9.5 min-w-0 items-center gap-1 border-b border-border bg-background px-3 py-1.5">
            <h2 className="min-w-0 flex-1 truncate text-xs font-semibold">Skills</h2>
            <IconButton label="New skill" size="sm" onClick={fn()}>
              <Plus aria-hidden />
            </IconButton>
            <IconButton label="New folder" size="sm" onClick={fn()}>
              <FolderPlus aria-hidden />
            </IconButton>
          </div>
          <FileTree
            label="Skill files"
            nodes={nodes}
            expanded={expanded}
            onExpandedChange={setExpanded}
            selectedId={file}
            onSelect={open}
          />
        </nav>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <EditorTabs
            label="Open files"
            tabs={tabs.map((path) => tabOf(path, dirty(path)))}
            value={file}
            onValueChange={setFile}
            onClose={close}
            actions={runAction}
          />
          <div className="min-w-0 truncate border-b border-border px-3.5 py-1.5 font-mono text-2xs text-muted-foreground">
            {file.split("/").join(" › ")}
          </div>
          {review ? (
            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-background p-4">
              <SkillReview
                className="mx-auto max-w-3xl"
                title="Skip promos that need a coupon code"
                file="greenleaf/activate-promos.ts"
                lines={reviewLines}
                meta="Agent · Today 14:05"
                description="Promos with a code failed on every run, so the skill now taps only the free ones and tells you how many it activated."
                permissions={{ added: reviewAdded, unchanged: reviewUnchanged }}
                onApprove={() => {
                  setEdits({ ...edits, "greenleaf/activate-promos.ts": reviewedSource })
                  setReview(false)
                }}
                onReject={() => setReview(false)}
              />
            </div>
          ) : (
            <CodeEditor
              key={file}
              ariaLabel={`Source of ${file}`}
              value={source}
              onChange={(next) => setEdits({ ...edits, [file]: next })}
              onSave={(text) => {
                setSaved({ ...saved, [file]: text })
                const { [file]: _saved, ...rest } = edits
                setEdits(rest)
              }}
              diagnostics={diagnostics}
              className="flex-1"
            />
          )}
          <BottomPanel
            label="Bottom panel"
            value={bottom}
            onValueChange={setBottom}
            className="h-47.5 shrink-0"
            runs={runsBody}
            output={outputBody}
            problems={problemsBody}
            problemCount={problems.length}
          />
        </div>
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Skills",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <SkillsPage /> }

export const Git: Story = { render: () => <SkillsPage initialSide="git" initialBottom="output" /> }

export const Artifacts: Story = { render: () => <SkillsPage initialSide="art" initialBottom="problems" /> }

export const Problems: Story = {
  render: () => <SkillsPage initialBottom="problems" initialProblems={sampleProblems} />,
}

export const Review: Story = { render: () => <SkillsPage initialSide="git" initialReview /> }
