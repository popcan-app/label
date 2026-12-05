import {
  DataTable,
  KeyValueGrid,
  Meter,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SettingsGroup,
  SettingsRow,
  SpendBreakdown,
  UsageMeter,
  WidgetCard,
  WidgetProgress,
  WidgetStat,
  type DataTableColumn,
  type SpendTone,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot, Code, ListChecks, MessageCircle, Plug, RefreshCw, ShieldCheck, TriangleAlert, Zap } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Period = "1" | "7" | "30"
type Group = "tasks" | "chats" | "skills" | "clients"
type Triple = readonly [number, number, number]

interface Model {
  id: string
  name: string
  short: string
  provider: string
  use: string
  tone: SpendTone
  requests: Triple
  input: Triple
  output: Triple
  cached: Triple
  cost: Triple
}

const models: Model[] = [
  {
    id: "opus",
    name: "Claude Opus 5.5",
    short: "Opus 5.5",
    provider: "Anthropic",
    use: "Chats, hard tasks",
    tone: "primary",
    requests: [18, 96, 402],
    input: [0.21, 1.1, 4.6],
    output: [0.03, 0.16, 0.71],
    cached: [0.4, 2.2, 9.1],
    cost: [0.62, 3.38, 9.84],
  },
  {
    id: "sonnet",
    name: "Claude Sonnet 5.5",
    short: "Sonnet 5.5",
    provider: "Anthropic",
    use: "Scheduled AI tasks",
    tone: "agent",
    requests: [41, 260, 1120],
    input: [0.18, 1.2, 5.3],
    output: [0.02, 0.13, 0.58],
    cached: [0.5, 3.1, 13.4],
    cost: [0.21, 1.31, 4.12],
  },
  {
    id: "haiku",
    name: "Claude Haiku 5.5",
    short: "Haiku 5.5",
    provider: "Anthropic",
    use: "Inbox sorting, call screening",
    tone: "ok",
    requests: [160, 1040, 4310],
    input: [0.09, 0.6, 2.6],
    output: [0.01, 0.05, 0.21],
    cached: [0.2, 1.4, 6],
    cost: [0.03, 0.21, 0.86],
  },
  {
    id: "local",
    name: "Local model",
    short: "Local",
    provider: "On lab.example.net",
    use: "Screen text, OCR",
    tone: "muted",
    requests: [220, 1500, 6400],
    input: [0.3, 2.1, 9],
    output: [0.02, 0.14, 0.6],
    cached: [0, 0, 0],
    cost: [0, 0, 0],
  },
]

const periodIndex: Record<Period, 0 | 1 | 2> = { "1": 0, "7": 1, "30": 2 }
const periodText: Record<Period, string> = { "1": "today", "7": "last 7 days", "30": "last 30 days" }

const barTones: Record<SpendTone, string> = {
  primary: "bg-primary",
  agent: "bg-agent",
  ok: "bg-ok",
  warn: "bg-warn",
  brand: "bg-brand",
  danger: "bg-danger",
  muted: "bg-muted-foreground",
}

const money = (v: number) => `$${v.toFixed(2)}`
const tokens = (v: number) => (v >= 1 ? `${v.toFixed(1)}M` : `${(v * 1000).toFixed(0)}K`)
const count = (v: number) => v.toLocaleString("en-US")

function totals(period: Period) {
  const i = periodIndex[period]
  const sum = (pick: (m: Model) => Triple) => models.reduce((n, m) => n + pick(m)[i], 0)
  const cost = sum((m) => m.cost)
  const cached = sum((m) => m.cached)
  const input = sum((m) => m.input)
  const output = sum((m) => m.output)
  const requests = sum((m) => m.requests)
  return { cost, cached, input, output, requests, hit: (cached / (cached + input)) * 100, saved: cached * 0.9 * 1.4 }
}

function spendSeries(period: Period): number[][] {
  const n = period === "1" ? 24 : Number(period)
  const scale = period === "1" ? 0.12 : 1
  let x = 17
  return Array.from({ length: n }, (_, i) =>
    [0.32, 0.14, 0.03].map((base) => {
      x = (x * 9301 + 49_297) % 233_280
      const weekend = i % 7 === 5 || i % 7 === 6 ? 0.6 : 1
      return Number((base * scale * (0.4 + (x / 233_280) * 1.3) * weekend).toFixed(3))
    }),
  )
}

function SpendChart({ period }: { period: Period }) {
  const series = spendSeries(period)
  const max = Math.max(...series.map((d) => d.reduce((a, b) => a + b, 0)))
  const unit = period === "1" ? "hour" : "day"
  return (
    <div className="grid min-w-0 gap-1.5">
      <div
        role="img"
        aria-label={`Estimated spend per ${unit} by model`}
        className="flex h-37.5 min-w-0 items-end gap-0.75"
      >
        {series.map((d, i) => {
          const total = d.reduce((a, b) => a + b, 0)
          const when = period === "1" ? `${i}:00` : `Day ${i + 1}`
          return (
            <span
              key={when}
              title={`${when} · ${money(total)}`}
              className="flex h-full min-w-0.75 flex-1 flex-col-reverse gap-px hover:brightness-110"
            >
              {d.map((v, k) => {
                const model = models[k]
                return model ? (
                  <i
                    key={model.id}
                    className={`block rounded-xs ${barTones[model.tone]}`}
                    style={{ height: `${((v / max) * 100).toFixed(1)}%` }}
                  />
                ) : null
              })}
            </span>
          )
        })}
      </div>
      <div className="flex justify-between text-2xs text-muted-foreground tabular-nums">
        <span>{period === "1" ? "00:00" : `${period} days ago`}</span>
        <span>{period === "1" ? "Now" : "Today"}</span>
      </div>
    </div>
  )
}

interface Spend {
  id: string
  kind: "task" | "chat" | "skill" | "client"
  name: string
  model: string
  runs: number
  tokens: string
  cache: number
  cost: number
}

const row = (
  kind: Spend["kind"],
  name: string,
  model: string,
  runs: number,
  tok: string,
  cache: number,
  cost: number,
): Spend => ({
  id: `${kind}-${name}`,
  kind,
  name,
  model,
  runs,
  tokens: tok,
  cache,
  cost,
})

const spendRows: Record<Group, Spend[]> = {
  tasks: [
    row("task", "Greenleaf: activate promos", "Sonnet 5.5", 30, "1.9M", 72, 2.14),
    row("task", "Morning briefing", "Sonnet 5.5", 30, "1.1M", 64, 1.26),
    row("task", "Parcelo: track parcels", "Haiku 5.5", 120, "0.8M", 58, 0.31),
    row("task", "Weekly Notewise digest", "Opus 5.5", 4, "0.6M", 41, 1.02),
    row("task", "Test Shop smoke test", "Sonnet 5.5", 9, "0.9M", 66, 0.74),
  ],
  chats: [
    row("chat", "Fix the Greenleaf skill", "Opus 5.5", 1, "1.4M", 70, 3.12),
    row("chat", "Plan the trip to Example City", "Opus 5.5", 1, "0.9M", 52, 2.05),
    row("chat", "Which subscriptions can go?", "Opus 5.5", 1, "0.4M", 48, 0.88),
    row("chat", "Quick questions", "Haiku 5.5", 38, "0.3M", 30, 0.12),
  ],
  skills: [
    row("skill", "greenleaf/activate-promos.ts", "Sonnet 5.5", 30, "1.7M", 74, 1.93),
    row("skill", "system/inbox-triage.ts", "Haiku 5.5", 620, "1.2M", 61, 0.44),
    row("skill", "phone/screen-calls.ts", "Haiku 5.5", 14, "0.2M", 22, 0.09),
    row("skill", "loyalty/activate-from-qr.ts", "Sonnet 5.5", 3, "0.1M", 35, 0.11),
  ],
  clients: [
    row("client", "Claude Desktop", "Its own model", 212, "—", 0, 0),
    row("client", "Code editor", "Its own model", 40, "—", 0, 0),
  ],
}

const kindIcons: Record<Spend["kind"], { icon: ReactNode; className: string }> = {
  task: { icon: <ListChecks />, className: "bg-ok-soft text-ok" },
  chat: { icon: <Bot />, className: "bg-agent-soft text-agent" },
  skill: { icon: <Code />, className: "bg-muted text-muted-foreground" },
  client: { icon: <Plug />, className: "bg-primary-soft text-primary" },
}

const groupHeader: Record<Group, string> = { tasks: "Task", chats: "Chat", skills: "Skill", clients: "Client" }

function spendColumns(group: Group): DataTableColumn<Spend>[] {
  return [
    {
      id: "name",
      header: groupHeader[group],
      mono: group === "skills",
      cell: (r) => (
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden
            className={`squircle grid size-7.5 shrink-0 place-items-center rounded-lg [&_svg]:size-3.5 ${kindIcons[r.kind].className}`}
          >
            {kindIcons[r.kind].icon}
          </span>
          <span className="truncate font-medium" dir="auto" title={r.name}>
            {r.name}
          </span>
        </span>
      ),
    },
    { id: "model", header: "Model", cell: (r) => <span className="text-muted-foreground">{r.model}</span> },
    { id: "runs", header: "Runs", align: "end", cell: (r) => <span className="tabular-nums">{count(r.runs)}</span> },
    { id: "tokens", header: "Tokens", align: "end", cell: (r) => <span className="tabular-nums">{r.tokens}</span> },
    {
      id: "cache",
      header: "Cache",
      align: "end",
      cell: (r) => <span className="tabular-nums">{r.cache ? `${r.cache}%` : "—"}</span>,
    },
    {
      id: "cost",
      header: "Cost",
      align: "end",
      cell: (r) => <b className="tabular-nums">{r.cost ? money(r.cost) : "Not billed here"}</b>,
    },
    {
      id: "per",
      header: "Per run",
      align: "end",
      cell: (r) => <span className="text-muted-foreground tabular-nums">{r.cost ? money(r.cost / r.runs) : "—"}</span>,
    },
  ]
}

function modelColumns(period: Period, total: number): DataTableColumn<Model>[] {
  const i = periodIndex[period]
  return [
    {
      id: "model",
      header: "Model",
      cell: (m) => (
        <span className="flex min-w-0 items-center gap-2.5">
          <span aria-hidden className={`size-2.5 shrink-0 rounded-xs ${barTones[m.tone]}`} />
          <span className="grid min-w-0 leading-tight">
            <span className="truncate font-medium" title={m.name}>
              {m.name}
            </span>
            <span className="truncate text-xs text-muted-foreground" title={`${m.provider} · ${m.use}`}>
              {m.provider} · {m.use}
            </span>
          </span>
        </span>
      ),
    },
    {
      id: "requests",
      header: "Requests",
      align: "end",
      cell: (m) => <span className="tabular-nums">{count(m.requests[i])}</span>,
    },
    {
      id: "input",
      header: "Input",
      align: "end",
      cell: (m) => <span className="tabular-nums">{tokens(m.input[i])}</span>,
    },
    {
      id: "cached",
      header: "From cache",
      align: "end",
      cell: (m) => <span className="tabular-nums">{m.cached[i] ? tokens(m.cached[i]) : "—"}</span>,
    },
    {
      id: "output",
      header: "Output",
      align: "end",
      cell: (m) => <span className="tabular-nums">{tokens(m.output[i])}</span>,
    },
    {
      id: "cost",
      header: "Cost",
      align: "end",
      cell: (m) => <b className="tabular-nums">{m.cost[i] ? money(m.cost[i]) : "Free"}</b>,
    },
    {
      id: "share",
      header: "Share",
      className: "w-28",
      cell: (m) => (
        <Meter
          value={total > 0 ? m.cost[i] / total : 0}
          max={1}
          label={`${m.name} share of spend`}
          tone={m.tone === "muted" || m.tone === "brand" ? "primary" : m.tone}
        />
      ),
    },
  ]
}

const windows = [
  { id: "w5h", label: "Anthropic · 5-hour window", value: 62, note: "Resets in 2 h 10 min" },
  { id: "week", label: "Anthropic · weekly", value: 38, note: "Resets Monday 09:00" },
]

function Heading({ children, side }: { children: ReactNode; side?: ReactNode }) {
  return (
    <div className="mx-1 mt-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
      <h2 className="min-w-0 flex-1 truncate text-2xs font-semibold text-muted-foreground">{children}</h2>
      {side}
    </div>
  )
}

const Box = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`squircle min-w-0 rounded-lg bg-surface p-3 inset-ring inset-ring-border ${className}`}>
    {children}
  </div>
)

const budgetPercent = Math.round((14.82 / 25) * 100)
const budgetRing = <WidgetProgress variant="mini" value={budgetPercent} label="Monthly budget used" />
const zapIcon = <Zap />
const shieldIcon = <ShieldCheck />
const cacheIcon = <RefreshCw />
const requestsIcon = <MessageCircle />

const ModelTable = DataTable<Model>
const SpendTable = DataTable<Spend>

function UsagePage({ initialPeriod = "30", initialGroup = "tasks" }: { initialPeriod?: Period; initialGroup?: Group }) {
  const [period, setPeriod] = useState<Period>(initialPeriod)
  const [group, setGroup] = useState<Group>(initialGroup)
  const t = totals(period)
  const i = periodIndex[period]
  const periodControl = useMemo(
    () => (
      <SegmentedControl aria-label="Period" value={period} onValueChange={(v) => setPeriod(v as Period)}>
        <SegmentedControlItem value="1">Today</SegmentedControlItem>
        <SegmentedControlItem value="7">7 days</SegmentedControlItem>
        <SegmentedControlItem value="30">30 days</SegmentedControlItem>
      </SegmentedControl>
    ),
    [period],
  )
  const groupControl = useMemo(
    () => (
      <SegmentedControl aria-label="Group by" value={group} onValueChange={(v) => setGroup(v as Group)}>
        <SegmentedControlItem value="tasks">Tasks</SegmentedControlItem>
        <SegmentedControlItem value="chats">Chats</SegmentedControlItem>
        <SegmentedControlItem value="skills">Skills</SegmentedControlItem>
        <SegmentedControlItem value="clients">MCP clients</SegmentedControlItem>
      </SegmentedControl>
    ),
    [group],
  )
  return (
    <PageShell
      section="usage"
      title="Usage"
      subtitle="Models, limits and what agents cost"
      status={`Estimated ${money(t.cost)} · ${periodText[period]}`}
    >
      <div className="grid max-w-245 min-w-0 gap-2 px-4.5 py-4">
        <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(11.875rem,1fr))] gap-3.5">
          <WidgetCard title="Spent" icon={zapIcon} accent="agent" tone="solid" tile>
            <WidgetStat variant="tile" value={money(t.cost)} caption={`estimated · ${periodText[period]}`} />
          </WidgetCard>
          <WidgetCard title="Monthly budget" icon={shieldIcon} accent="primary" tone="tint" tile>
            <WidgetStat variant="tile" value={`${budgetPercent}%`} caption="$14.82 of $25.00" aside={budgetRing} />
          </WidgetCard>
          <WidgetCard title="Cache" icon={cacheIcon} accent="ok" tone="tint" tile>
            <WidgetStat
              variant="tile"
              value={`${t.hit.toFixed(0)}%`}
              caption={`of input read from cache · saved ~${money(t.saved)}`}
            />
          </WidgetCard>
          <WidgetCard title="Requests" icon={requestsIcon} accent="primary" tone="plain" tile>
            <WidgetStat
              variant="tile"
              value={count(t.requests)}
              caption={`${tokens(t.input + t.output + t.cached)} tokens in all`}
            />
          </WidgetCard>
        </div>

        <Heading side={periodControl}>Spend by model</Heading>
        <Box className="grid gap-2.5 p-3.5">
          <SpendChart period={period} />
          <SpendBreakdown
            label="Spend by model"
            format={money}
            items={models.slice(0, 3).map((m) => ({ id: m.id, label: m.short, value: m.cost[i], tone: m.tone }))}
          />
          <p className="text-xs text-muted-foreground">Local model is free</p>
        </Box>

        <Heading>Models</Heading>
        <Box className="overflow-x-auto p-0">
          <ModelTable
            label="Models"
            columns={modelColumns(period, t.cost)}
            rows={models}
            getRowId={(m) => m.id}
            layout="table"
            density="compact"
          />
        </Box>

        <Heading>Limits</Heading>
        <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(13.125rem,1fr))] gap-2.5">
          {windows.map((w) => (
            <Box key={w.id} className="grid gap-2 px-3.5 text-xs">
              <div className="flex min-w-0 items-baseline justify-between gap-2">
                <span className="min-w-0 truncate font-semibold" title={w.label}>
                  {w.label}
                </span>
                <span className="shrink-0 tabular-nums">{w.value}%</span>
              </div>
              <Meter value={w.value} label={w.label} valueText={`${w.value}%`} thresholds={{ warn: 0.8 }} />
              <p className="text-xs text-muted-foreground">{w.note}</p>
            </Box>
          ))}
          <Box className="px-3.5">
            <UsageMeter label="Budget · today" spent={0.84} budget={2} note="AI tasks pause at the limit" />
          </Box>
          <Box className="px-3.5">
            <UsageMeter label="Budget · this month" spent={14.82} budget={25} />
          </Box>
        </div>

        <Heading side={groupControl}>Where it went</Heading>
        <Box className="grid gap-2 overflow-x-auto p-0">
          <SpendTable
            label={`Spend by ${groupHeader[group].toLowerCase()}`}
            columns={spendColumns(group)}
            rows={spendRows[group]}
            getRowId={(r) => r.id}
            layout="table"
            density="compact"
          />
          {group === "clients" && (
            <p className="flex items-center gap-1.5 px-3 pb-2 text-xs text-muted-foreground [&_svg]:size-3.5">
              <Plug aria-hidden />
              MCP clients run on their own model and account. Popcan only counts their requests.
            </p>
          )}
        </Box>

        <Heading>Cache</Heading>
        <Box className="flex flex-wrap items-center gap-5 p-4">
          <div className="grid w-27.5 justify-items-center gap-1">
            <WidgetProgress
              value={t.hit}
              label="Cache hit rate"
              valueText={`${t.hit.toFixed(0)}%`}
              className="h-24 w-full"
            />
            <span className="text-xs text-muted-foreground">hit rate</span>
          </div>
          <KeyValueGrid
            className="min-w-0 flex-1 basis-80"
            items={[
              {
                id: "read",
                label: "Read from cache",
                value: tokens(t.cached),
                hint: "Billed at a tenth of the input price",
              },
              {
                id: "written",
                label: "Written to cache",
                value: tokens(t.cached * 0.12),
                hint: "Costs a bit more than plain input",
              },
              { id: "saved", label: "Saved", value: `~${money(t.saved)}`, hint: "Compared with no cache" },
            ]}
          />
        </Box>
        <SettingsGroup>
          <SettingsRow
            label="Biggest cached parts"
            description="Popcan rules, your rules, skill sources and screen trees"
          >
            <span className="text-xs text-muted-foreground tabular-nums">~18K tokens per request</span>
          </SettingsRow>
          <SettingsRow label="Keep cache for" description="Longer helps tasks that run every few minutes">
            <SegmentedControl aria-label="Cache lifetime" defaultValue="1h" onValueChange={fn()}>
              <SegmentedControlItem value="5m">5 min</SegmentedControlItem>
              <SegmentedControlItem value="1h">1 hour</SegmentedControlItem>
            </SegmentedControl>
          </SettingsRow>
          <SettingsRow label="Warn me when the hit rate drops below">
            <Select defaultValue="40" onValueChange={fn()}>
              <SelectTrigger aria-label="Cache warning" className="w-28" />
              <SelectContent>
                <SelectItem value="30">30%</SelectItem>
                <SelectItem value="40">40%</SelectItem>
                <SelectItem value="50">50%</SelectItem>
                <SelectItem value="never">Never</SelectItem>
              </SelectContent>
            </Select>
          </SettingsRow>
        </SettingsGroup>
        <p className="mt-1.5 flex items-start gap-1.5 text-xs text-muted-foreground [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
          <TriangleAlert aria-hidden />
          <span className="min-w-0">
            Costs are estimates from token counts and list prices. Your provider's bill is the source of truth.
          </span>
        </p>
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Usage",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <UsagePage /> }

export const TodayByChat: Story = { render: () => <UsagePage initialPeriod="1" initialGroup="chats" /> }

export const McpClients: Story = { render: () => <UsagePage initialGroup="clients" /> }
