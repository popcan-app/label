import {
  AppIcon,
  Button,
  DataTable,
  Dialog,
  DialogContent,
  Empty,
  Input,
  InspectorGroup,
  KeyValueList,
  KeyValueRow,
  KindPicker,
  Meter,
  RunStrip,
  RunTimeline,
  ScheduleEditor,
  SegmentedControl,
  SegmentedControlItem,
  Switch,
  Tag,
  TaskDetail,
  TaskRow,
  TaskStatusPill,
  Textarea,
  type DataTableColumn,
  type RunStep,
  type RunStripRun,
  type Schedule,
  type TaskKind,
  type TaskStatus,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Eye, LayoutGrid, ListChecks, Play, Plus, RefreshCw, Smartphone, Square, TriangleAlert } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Filter = "all" | TaskKind

interface Task {
  id: string
  name: string
  kind: TaskKind
  on: boolean
  scheduleText: string
  schedule: Schedule | null
  next: string
  last: TaskStatus
  device: string
  runs: string
  skill?: string
  prompt?: string
  backend?: string
  budget?: [number, number]
}

interface RunRow {
  id: string
  started: string
  took: string
  status: TaskStatus
  cost: string
}

const now = Date.UTC(2026, 11, 4, 13, 20)

const tasks: Task[] = [
  {
    id: "t1",
    name: "Morning promos",
    kind: "script",
    on: true,
    scheduleText: "Every day at 08:00",
    schedule: { kind: "daily", at: 8 * 60 },
    next: "Tomorrow 08:00",
    last: "done",
    skill: "greenleaf/activate-promos.ts",
    device: "Pixel-ish 6.1″",
    runs: "oooooooofooooooooooooooooooofoo",
  },
  {
    id: "t2",
    name: "Track parcels and remind me",
    kind: "agent",
    on: true,
    scheduleText: "Every 2 hours, 08:00–20:00",
    schedule: { kind: "interval", every: 2, unit: "hours" },
    next: "Today 16:00",
    last: "running",
    prompt:
      "Check Parcelo for parcels arriving today. Add a calendar reminder an hour before each delivery window and tell me in Inbox.",
    backend: "Built-in agent",
    device: "Daily",
    budget: [0.42, 2],
    runs: "oooooooooooooofoooooooooooooor",
  },
  {
    id: "t3",
    name: "Weekly Notewise digest",
    kind: "agent",
    on: true,
    scheduleText: "Mondays at 09:00",
    schedule: { kind: "weekly", days: [1], at: 9 * 60 },
    next: "Mon 09:00",
    last: "done",
    prompt: "Summarise notes edited this week into one note titled Digest.",
    backend: "Claude via MCP",
    device: "Tablet 11″",
    budget: [0.1, 1],
    runs: "oooooooo",
  },
  {
    id: "t4",
    name: "Daily backup",
    kind: "script",
    on: true,
    scheduleText: "Every day at 18:00",
    schedule: { kind: "daily", at: 18 * 60 },
    next: "Today 18:00",
    last: "done",
    skill: "system/daily-backup.ts",
    device: "All devices",
    runs: "oooooooooooooooooooooooooooooo",
  },
  {
    id: "t5",
    name: "Smoke test Test Shop",
    kind: "script",
    on: false,
    scheduleText: "When a new APK is installed",
    schedule: null,
    next: "Paused",
    last: "failed",
    skill: "testshop/smoke.ts",
    device: "Pixel-ish 6.1″",
    runs: "ooffsoff",
  },
  {
    id: "t6",
    name: "Clear old notifications",
    kind: "script",
    on: true,
    scheduleText: "Sundays at 03:00",
    schedule: { kind: "weekly", days: [0], at: 3 * 60 },
    next: "Sun 03:00",
    last: "skipped",
    skill: "system/clear-notifications.ts",
    device: "All devices",
    runs: "ooososo",
  },
]

const runLog: RunRow[] = [
  { id: "#212", started: "Today 14:00", took: "2m 40s", status: "running", cost: "$0.06" },
  { id: "#211", started: "Today 12:00", took: "1m 58s", status: "done", cost: "$0.05" },
  { id: "#210", started: "Today 10:00", took: "2m 12s", status: "done", cost: "$0.05" },
  { id: "#209", started: "Today 08:00", took: "3m 05s", status: "failed", cost: "$0.09" },
  { id: "#208", started: "Yesterday 20:00", took: "1m 44s", status: "done", cost: "$0.04" },
]

const stripStatus: Record<string, TaskStatus> = { o: "done", f: "failed", s: "skipped", r: "running" }

function stripRuns(runs: string): RunStripRun[] {
  return runs.split("").map((c, i) => {
    const status = stripStatus[c] ?? "done"
    return { id: `r${i}`, status, label: `Run ${i + 1}` }
  })
}

const stepRows: [string, string][] = [
  ["Opening Parcelo", "launch app=Parcelo"],
  ["Reading 3 active parcels", "read list=parcels"],
  ["Parcel EX-2041 arrives today 16:00–18:00", 'tap text="EX-2041"'],
  ["Adding a calendar reminder for 15:00", "intent=calendar.insert"],
  ["Posting a note to Inbox", "notify owner"],
]

function stepsFor(run: RunRow): RunStep[] {
  return stepRows.map(([label, detail], i) => {
    let status: RunStep["status"] = "done"
    if (run.status === "running") status = i < 3 ? "done" : i === 3 ? "current" : "pending"
    if (run.status === "failed") status = i < 2 ? "done" : i === 2 ? "failed" : "pending"
    return { id: String(i + 1), label, detail, status }
  })
}

function DeviceTag({ device }: { device: string }) {
  return (
    <Tag>
      {device === "All devices" ? <LayoutGrid aria-hidden /> : <Smartphone aria-hidden />}
      <span className="min-w-0 truncate">{device}</span>
    </Tag>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid min-w-0 content-start gap-1.5 pt-0.5">
      <h3 className="mx-1 min-w-0 truncate text-2xs font-semibold text-muted-foreground">{title}</h3>
      {children}
    </section>
  )
}

const mayUse = (
  <span className="flex min-w-0 items-center justify-end gap-1">
    <AppIcon name="Parcelo" size="sm" />
    <AppIcon name="Calendar" size="sm" />
    <span className="text-muted-foreground">2 apps</span>
  </span>
)

function BudgetRow({ budget }: { budget: [number, number] }) {
  const text = `$${budget[0].toFixed(2)} of $${budget[1]}`
  return (
    <div className="grid min-w-0 gap-1.5 border-t border-border p-2.5 text-sm">
      <div className="flex min-w-0 justify-between gap-2.5">
        <span className="min-w-0 truncate">Budget today</span>
        <span className="shrink-0 tabular-nums">{text}</span>
      </div>
      <Meter label="Budget today" value={budget[0]} max={budget[1]} valueText={text} tone="agent" />
    </div>
  )
}

function TaskBody({ task }: { task: Task }) {
  return (
    <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(16.25rem,100%),1fr))] gap-x-4.5">
      <Section title={task.kind === "agent" ? "What the agent should do" : "What runs"}>
        {task.kind === "agent" ? (
          <>
            <Textarea aria-label="Instructions" dir="auto" rows={4} defaultValue={task.prompt} />
            <KeyValueList className="mt-0.5">
              <KeyValueRow label="Agent" value={task.backend} />
              <KeyValueRow label="May use" value={mayUse} />
              <KeyValueRow label="Risky steps" value="Ask me in Inbox" />
              {task.budget && <BudgetRow budget={task.budget} />}
            </KeyValueList>
          </>
        ) : (
          <>
            <KeyValueList>
              <KeyValueRow label="Skill" value={task.skill} mono />
              <KeyValueRow label="Parameters" value="{ maxPromos: 20 }" mono />
              <KeyValueRow label="On failure" value="Retry once, then tell me" />
              <KeyValueRow label="Timeout" value="5 min" />
            </KeyValueList>
            <p className="text-sm text-muted-foreground">Runs without a model. No tokens are spent.</p>
          </>
        )}
      </Section>
      <Section title="When">
        {task.schedule ? (
          <ScheduleEditor
            key={task.id}
            defaultValue={task.schedule}
            now={now}
            offsetMinutes={60}
            timeZoneLabel="UTC+1"
            previewCount={4}
            summary={task.scheduleText}
            onValueChange={fn()}
          />
        ) : (
          <KeyValueList>
            <KeyValueRow label="Trigger" value={task.scheduleText} />
          </KeyValueList>
        )}
      </Section>
    </div>
  )
}

function runColumns(kind: TaskKind, runId: string, onOpen: (id: string) => void): DataTableColumn<RunRow>[] {
  return [
    {
      id: "run",
      header: "Run",
      mono: true,
      cell: (run) => (
        <button
          type="button"
          aria-label={`Open run ${run.id}`}
          aria-current={run.id === runId ? "true" : undefined}
          onClick={() => onOpen(run.id)}
          className="max-w-full truncate rounded-xs underline-offset-2 not-disabled:hover:underline"
        >
          {run.id}
        </button>
      ),
    },
    { id: "started", header: "Started", cell: (run) => <span className="tabular-nums">{run.started}</span> },
    { id: "took", header: "Took", align: "end", cell: (run) => <span className="tabular-nums">{run.took}</span> },
    ...(kind === "agent"
      ? [
          {
            id: "cost",
            header: "Cost",
            align: "end" as const,
            cell: (run: RunRow) => <span className="tabular-nums">{run.cost}</span>,
          },
        ]
      : []),
    { id: "result", header: "Result", cell: (run) => <TaskStatusPill status={run.status} /> },
  ]
}

function RunsTable({ task, runId, onOpen }: { task: Task; runId: string; onOpen: (id: string) => void }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-xl border border-border bg-surface">
      <DataTable
        label="Runs"
        columns={runColumns(task.kind, runId, onOpen)}
        rows={runLog}
        getRowId={(run) => run.id}
        selectedIds={[runId]}
      />
    </div>
  )
}

function RunInspector({ run, kind }: { run: RunRow; kind: TaskKind }) {
  const pill = useMemo(() => <TaskStatusPill status={run.status} />, [run.status])
  return (
    <div className="grid min-w-0 content-start">
      <div className="sticky top-0 z-10 flex min-h-9.5 min-w-0 items-center gap-2 border-b border-border bg-background/88 px-3 py-1.5 backdrop-blur-sm">
        <h2 className="min-w-0 flex-1 truncate text-xs font-semibold">
          Run <span className="font-mono">{run.id}</span>
        </h2>
        {pill}
      </div>
      <InspectorGroup>
        <RunTimeline steps={stepsFor(run)} />
        {run.status === "failed" && (
          <div
            role="note"
            className="mt-1 flex min-w-0 items-start gap-3 rounded-2xl bg-warn/8 px-3.5 py-3 inset-ring inset-ring-warn/20"
          >
            <span aria-hidden className="grid size-7.5 shrink-0 place-items-center rounded-lg bg-warn/16 text-warn">
              <TriangleAlert className="size-4" />
            </span>
            <div className="grid min-w-0 gap-0.5 pt-px text-xs">
              <b className="font-semibold">Stopped at step 3</b>
              <p className="text-foreground/80">Parcelo showed a sign-in screen. The agent asked for help in Inbox.</p>
            </div>
          </div>
        )}
      </InspectorGroup>
      {kind === "agent" && (
        <InspectorGroup title="Tokens">
          <KeyValueList>
            <KeyValueRow label="Input" value="18,240" />
            <KeyValueRow label="Output" value="1,120" />
            <KeyValueRow label="Tool calls" value="14" />
          </KeyValueList>
        </InspectorGroup>
      )}
      <InspectorGroup>
        <div className="flex min-w-0 flex-wrap gap-2">
          {run.status === "running" ? (
            <>
              <Button variant="danger-ghost" onClick={fn()}>
                <Square aria-hidden />
                <span className="truncate">Stop</span>
              </Button>
              <Button onClick={fn()}>
                <Eye aria-hidden />
                <span className="truncate">Watch</span>
              </Button>
            </>
          ) : (
            <Button onClick={fn()}>
              <RefreshCw aria-hidden />
              <span className="truncate">Run again</span>
            </Button>
          )}
        </div>
      </InspectorGroup>
    </div>
  )
}

function NewTaskDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="New task"
        footer={
          <>
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={fn()}>
              Create
            </Button>
          </>
        }
      >
        <div className="grid min-w-0 gap-3">
          <KindPicker
            defaultValue="script"
            aria-label="Kind"
            descriptions={{
              script: "Runs a skill. No model, no tokens.",
              agent: "Follows instructions, decides steps, asks for approvals.",
            }}
          />
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            Name
            <Input placeholder="Check the weather every morning" />
          </label>
        </div>
      </DialogContent>
    </Dialog>
  )
}

const listIcon = <ListChecks aria-hidden />

function TasksPage({
  initialTask = "t2",
  initialRun = "#212",
  list = tasks,
  creating = false,
}: {
  initialTask?: string
  initialRun?: string
  list?: Task[]
  creating?: boolean
}) {
  const [filter, setFilter] = useState<Filter>("all")
  const [selectedId, setSelectedId] = useState(initialTask)
  const [runId, setRunId] = useState(initialRun)
  const [newOpen, setNewOpen] = useState(creating)
  const shown = list.filter((t) => filter === "all" || t.kind === filter)
  const task = list.find((t) => t.id === selectedId)
  const run = runLog.find((r) => r.id === runId) ?? runLog[0]
  const filterSwitch = useMemo(
    () => (
      <SegmentedControl aria-label="Filter tasks" value={filter} onValueChange={(v) => setFilter(v as Filter)}>
        <SegmentedControlItem value="all">All</SegmentedControlItem>
        <SegmentedControlItem value="script">Scripts</SegmentedControlItem>
        <SegmentedControlItem value="agent">AI agents</SegmentedControlItem>
      </SegmentedControl>
    ),
    [filter],
  )
  const newButton = useMemo(
    () => (
      <Button variant="primary" onClick={() => setNewOpen(true)}>
        <Plus aria-hidden />
        <span className="truncate">New task</span>
      </Button>
    ),
    [],
  )
  const inspector = useMemo(() => (task && run ? <RunInspector run={run} kind={task.kind} /> : undefined), [task, run])
  const active = list.filter((t) => t.on).length
  const running = list.some((t) => t.last === "running") ? 1 : 0
  const status = useMemo(
    () => (
      <span className="tabular-nums">
        {active} active · {running} running
      </span>
    ),
    [active, running],
  )
  const device = task?.device
  const deviceTag = useMemo(() => (device ? <DeviceTag device={device} /> : null), [device])
  return (
    <PageShell
      section="tasks"
      title="Tasks"
      subtitle="Scripts and agents on a schedule"
      tabs={filterSwitch}
      actions={newButton}
      inspector={inspector}
      inspectorLabel="Run"
      status={status}
    >
      <div className="flex h-full min-h-0 min-w-0">
        <nav
          aria-label="Tasks"
          className="w-80 max-w-[45%] min-w-0 shrink-0 overflow-y-auto border-e border-border bg-background p-1.5"
        >
          {shown.length === 0 ? (
            <Empty icon={listIcon} title="No tasks yet" description="Create one with New task." />
          ) : (
            <ul className="grid min-w-0 gap-px">
              {shown.map((t) => (
                <li key={t.id} className="min-w-0">
                  <TaskRow
                    name={t.name}
                    kind={t.kind}
                    schedule={t.scheduleText}
                    next={t.next}
                    status={t.last}
                    enabled={t.on}
                    selected={t.id === selectedId}
                    onClick={() => setSelectedId(t.id)}
                  />
                </li>
              ))}
            </ul>
          )}
        </nav>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto px-4.5 py-4">
          {task ? (
            <TaskDetail
              name={task.name}
              kind={task.kind}
              tags={deviceTag}
              actions={
                <>
                  <Switch aria-label="Enabled" defaultChecked={task.on} key={task.id} />
                  <Button variant={task.kind === "agent" ? "agent" : "primary"} onClick={fn()}>
                    <Play aria-hidden />
                    <span className="truncate">Run now</span>
                  </Button>
                </>
              }
            >
              <TaskBody task={task} />
              <section className="mt-3 grid min-w-0 gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <h3 className="min-w-0 flex-1 truncate text-2xs font-semibold text-muted-foreground">Runs</h3>
                  <RunStrip label={`Last ${task.runs.length} runs`} runs={stripRuns(task.runs)} />
                </div>
                <RunsTable task={task} runId={runId} onOpen={setRunId} />
              </section>
            </TaskDetail>
          ) : (
            <Empty icon={listIcon} title="Pick a task" description="Its schedule and runs show here." />
          )}
        </div>
      </div>
      <NewTaskDialog open={newOpen} onOpenChange={setNewOpen} />
    </PageShell>
  )
}

const meta = {
  title: "Pages/Tasks",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <TasksPage /> }

export const FailedScript: Story = { render: () => <TasksPage initialTask="t5" initialRun="#209" /> }

export const NewTask: Story = { render: () => <TasksPage creating /> }

export const NoTasks: Story = { render: () => <TasksPage list={[]} initialTask="" /> }
