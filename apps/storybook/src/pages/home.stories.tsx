import { sampleBars, sampleMatrix } from "@popcan/storybook-kit"
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Empty,
  EventCard,
  IconButton,
  Meter,
  StatusDot,
  Tag,
  WidgetButton,
  WidgetCard,
  WidgetChart,
  WidgetCode,
  WidgetImage,
  WidgetList,
  WidgetProgress,
  WidgetStat,
  WidgetText,
  WidgetUpdated,
  type CalendarEvent,
  type WidgetAccent,
  type WidgetListItem,
  type WidgetSize,
  type WidgetTone,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Bell,
  Bot,
  Camera,
  Check,
  ChevronRight,
  Code,
  Ellipsis,
  Footprints,
  Globe,
  HardDriveDownload,
  KeyRound,
  LayoutGrid,
  ListChecks,
  MessageCircle,
  Package,
  Play,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Tablet,
  Trash2,
  TriangleAlert,
  X,
  Zap,
} from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

const HOUR = 3_600_000
const MINUTE = 60_000
const zone = 60
const dayStart = Date.UTC(2026, 11, 4) - zone * MINUTE
const at = (hour: number, minute = 0) => dayStart + hour * HOUR + minute * MINUTE
const now = at(14, 20)

const gymQr = sampleMatrix(25, 7)
const cardBars = sampleBars(61, 11)
const shotSrc =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 9 16'><rect width='9' height='16' opacity='.25'/><rect x='1' y='2' width='7' height='1' opacity='.4'/><rect x='1' y='4' width='5' height='1' opacity='.3'/><rect x='1' y='6' width='6' height='1' opacity='.3'/></svg>"

interface WidgetSpec {
  id: string
  title: string
  icon: ReactNode
  accent: WidgetAccent
  tone: WidgetTone
  size: WidgetSize
  by: string
  hideHeader?: boolean
  body: ReactNode
}

const parcels: WidgetListItem[] = [
  { id: "p1", title: "EX-2041", detail: "Out for delivery", value: "Today 16–18", status: "warn", statusLabel: "Due" },
  { id: "p2", title: "EX-1988", detail: "Ready", value: "Locker 14", status: "ok", statusLabel: "Ready" },
  { id: "p3", title: "EX-2102", detail: "In transit", value: "Dec 9", status: "off", statusLabel: "Waiting" },
]

const shortcuts = [
  { id: "promos", label: "Promos", icon: <Play />, skill: "greenleaf/activate-promos.ts" },
  { id: "backup", label: "Back up", icon: <HardDriveDownload />, skill: "system/daily-backup.ts" },
  { id: "clear", label: "Clear", icon: <Bell />, skill: "system/clear-notifications.ts" },
  { id: "parcels", label: "Parcels", icon: <Package />, skill: "parcelo/track-parcels.ts" },
]

const shots = [
  { id: "g1", label: "Offers tab", failed: true },
  { id: "g2", label: "Sign-in wall", failed: true },
  { id: "g3", label: "Coupon field", failed: false },
  { id: "g4", label: "Cart", failed: false },
  { id: "g5", label: "Card screen", failed: false },
  { id: "g6", label: "Promo list", failed: false },
]

const runSkill = fn()

const widgets: WidgetSpec[] = [
  {
    id: "w1",
    title: "Greenleaf points",
    icon: <Star />,
    accent: "ok",
    tone: "tint",
    size: "m",
    by: "Built-in agent",
    body: (
      <>
        <WidgetStat value="18,450" unit="pts" delta="+1,200" caption="this week" />
        <WidgetChart
          kind="spark"
          values={[12.1, 12.4, 13, 13.1, 14.2, 15, 15.8, 16.1, 17.2, 17.25, 18.45]}
          label="Greenleaf points over the last month"
          bleed
        />
      </>
    ),
  },
  {
    id: "w2",
    title: "Greenleaf card",
    icon: <Star />,
    accent: "ok",
    tone: "plain",
    size: "m",
    by: "Built-in agent",
    body: (
      <>
        <p className="flex min-w-0 items-baseline gap-2 text-xs text-muted-foreground">
          <span className="truncate font-semibold text-foreground">Greenleaf</span>
          <span className="truncate">Gold member</span>
        </p>
        <WidgetCode
          kind="barcode"
          bars={cardBars}
          label="Greenleaf card barcode"
          caption="GL 4400 1234 5678"
          className="mt-auto"
        />
      </>
    ),
  },
  {
    id: "w3",
    title: "Activate a loyalty card",
    icon: <Camera />,
    accent: "agent",
    tone: "solid",
    size: "s",
    by: "Claude via MCP",
    body: (
      <>
        <WidgetText>Scan the QR at the till</WidgetText>
        <WidgetButton onClick={fn()}>
          Scan
          <ChevronRight aria-hidden className="rtl:-scale-x-100" />
        </WidgetButton>
      </>
    ),
  },
  {
    id: "w4",
    title: "Grocery spend",
    icon: <Zap />,
    accent: "primary",
    tone: "plain",
    size: "l",
    by: "Built-in agent",
    body: (
      <>
        <WidgetStat value="€120" caption="this week · budget €120" />
        <WidgetChart
          kind="bar"
          values={[84, 112, 96, 140, 101, 88, 120]}
          labels={["O20", "O27", "N3", "N10", "N17", "N24", "D1"]}
          label="Grocery spend per week"
          className="mt-auto"
        />
      </>
    ),
  },
  {
    id: "w5",
    title: "Shortcuts",
    icon: <Zap />,
    accent: "brand",
    tone: "plain",
    size: "m",
    by: "You",
    body: (
      <div className="mt-2 grid min-w-0 grid-cols-2 gap-1.5">
        {shortcuts.map((s) => (
          <Button
            key={s.id}
            variant="ghost"
            size="sm"
            className="min-w-0 justify-start bg-muted"
            title={s.skill}
            onClick={() => runSkill(s.skill)}
          >
            <span aria-hidden className="flex text-brand">
              {s.icon}
            </span>
            <span className="truncate">{s.label}</span>
          </Button>
        ))}
      </div>
    ),
  },
  {
    id: "w6",
    title: "Parcels",
    icon: <Package />,
    accent: "warn",
    tone: "plain",
    size: "m",
    by: "Built-in agent",
    body: <WidgetList items={parcels} />,
  },
  {
    id: "w7",
    title: "From the agent",
    icon: <MessageCircle />,
    accent: "primary",
    tone: "tint",
    size: "s",
    by: "Claude via MCP",
    body: (
      <>
        <WidgetText className="text-sm">Milk is €0.99 at Greenleaf until Sunday. Added to Shopping.</WidgetText>
        <WidgetUpdated by="Claude via MCP">13:10</WidgetUpdated>
      </>
    ),
  },
  {
    id: "w8",
    title: "Gym entry",
    icon: <Globe />,
    accent: "danger",
    tone: "plain",
    size: "s",
    by: "Built-in agent",
    hideHeader: true,
    body: (
      <WidgetCode kind="qr" modules={gymQr} label="Gym entry code" caption="Valid today" className="min-h-0 flex-1" />
    ),
  },
  {
    id: "w9",
    title: "Failed run screenshots",
    icon: <Camera />,
    accent: "agent",
    tone: "plain",
    size: "w",
    by: "Built-in agent",
    body: (
      <ul className="mt-1 grid min-h-0 min-w-0 flex-1 grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2 overflow-hidden">
        {shots.map((s) => (
          <li key={s.id} className="relative flex min-h-0 min-w-0 flex-col gap-1">
            <WidgetImage src={shotSrc} alt={s.label} className="mt-0" />
            {s.failed && (
              <Tag tone="danger" size="sm" className="absolute start-1.5 top-1.5">
                Failed
              </Tag>
            )}
            <span className="truncate text-2xs text-muted-foreground" title={s.label}>
              {s.label}
            </span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "w10",
    title: "Steps",
    icon: <Footprints />,
    accent: "ok",
    tone: "plain",
    size: "s",
    by: "FitTrail skill",
    body: (
      <>
        <WidgetStat value="7,812" caption="of 10,000" />
        <Meter value={78} label="Steps today" valueText="78%" tone="ok" className="mt-2" />
      </>
    ),
  },
  {
    id: "w11",
    title: "Promos",
    icon: <ListChecks />,
    accent: "agent",
    tone: "solid",
    size: "s",
    by: "Claude via MCP",
    hideHeader: true,
    body: <WidgetProgress value={6} max={7} label="Promos activated" valueText="6/7" caption="Promos activated" />,
  },
]

const sizeLabels: Record<WidgetSize, string> = { s: "Small", m: "Medium", l: "Large", w: "Wide" }
const toneLabels: Record<WidgetTone, string> = { plain: "Plain", tint: "Tinted", solid: "Solid" }
const solidAccents = new Set<WidgetAccent>(["primary", "brand", "agent", "danger"])

interface Look {
  size: WidgetSize
  tone: WidgetTone
}

function WidgetMenu({
  spec,
  look,
  onLook,
  onRemove,
}: {
  spec: WidgetSpec
  look: Look
  onLook: (look: Look) => void
  onRemove: () => void
}) {
  const tones = (Object.keys(toneLabels) as WidgetTone[]).filter((t) => t !== "solid" || solidAccents.has(spec.accent))
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton label={`Menu for ${spec.title}`} size="sm">
          <Ellipsis />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Size</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={look.size} onValueChange={(v) => onLook({ ...look, size: v as WidgetSize })}>
          {(Object.keys(sizeLabels) as WidgetSize[]).map((s) => (
            <DropdownMenuRadioItem key={s} value={s}>
              {sizeLabels[s]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Look</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={look.tone} onValueChange={(v) => onLook({ ...look, tone: v as WidgetTone })}>
          {tones.map((t) => (
            <DropdownMenuRadioItem key={t} value={t}>
              {toneLabels[t]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={fn()}>
          <Bot aria-hidden />
          Ask the agent to change it
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={fn()}>
          <Code aria-hidden />
          Open the skill
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="danger" onSelect={onRemove}>
          <Trash2 aria-hidden />
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface Summary {
  id: string
  label: string
  icon: ReactNode
  value: string
  caption: string
  accent: WidgetAccent
  tone: WidgetTone
  bad?: boolean
  visual?: ReactNode
}

const deviceIcons = [
  { id: "pixel", label: "Pixel-ish 6.1″, online", icon: <Smartphone />, on: true },
  { id: "daily", label: "Daily, online", icon: <Smartphone />, on: true },
  { id: "tablet", label: "Tablet 11″, stopped", icon: <Tablet />, on: false },
]

const summaries: Summary[] = [
  {
    id: "devices",
    label: "Devices",
    icon: <Smartphone />,
    value: "2",
    caption: "of 3 running",
    accent: "ok",
    tone: "tint",
    visual: (
      <span className="flex gap-1">
        {deviceIcons.map((d) => (
          <span
            key={d.id}
            title={d.label}
            className={
              d.on
                ? "grid size-6 place-items-center rounded-sm bg-ok-soft text-ok [&_svg]:size-3.5"
                : "grid size-6 place-items-center rounded-sm bg-muted text-muted-foreground [&_svg]:size-3.5"
            }
          >
            {d.icon}
          </span>
        ))}
      </span>
    ),
  },
  {
    id: "agent",
    label: "Agents",
    icon: <Bot />,
    value: "2",
    caption: "working now",
    accent: "agent",
    tone: "solid",
    visual: (
      <WidgetChart
        kind="spark"
        values={[2, 3, 3, 5, 4, 6, 5, 7, 6, 8, 7, 9]}
        label="Agent runs today"
        className="h-8 w-20"
      />
    ),
  },
  {
    id: "tasks",
    label: "Tasks today",
    icon: <ListChecks />,
    value: "14",
    caption: "1 failed",
    accent: "primary",
    tone: "plain",
    bad: true,
    visual: (
      <WidgetChart kind="bar" values={[3, 5, 2, 4, 6, 1, 3, 5, 2, 4]} label="Task runs per hour" className="h-8 w-20" />
    ),
  },
  {
    id: "inbox",
    label: "Inbox",
    icon: <Bell />,
    value: "3",
    caption: "need you",
    accent: "warn",
    tone: "tint",
    visual: (
      <span aria-hidden className="flex -space-x-1.5 rtl:space-x-reverse">
        {[<ShieldCheck key="s" />, <KeyRound key="k" />, <MessageCircle key="m" />].map((icon) => (
          <span
            key={icon.key}
            className="grid size-6 place-items-center rounded-sm bg-surface text-warn shadow-raise [&_svg]:size-3.5"
          >
            {icon}
          </span>
        ))}
      </span>
    ),
  },
  {
    id: "backups",
    label: "Backups",
    icon: <HardDriveDownload />,
    value: "04:00",
    caption: "all devices ok",
    accent: "ok",
    tone: "plain",
    visual: <Check aria-hidden className="size-6 text-ok" />,
  },
]

const needs = [
  {
    id: "n1",
    icon: <ShieldCheck />,
    tone: "bg-agent-soft text-agent",
    title: "Allow a payment step?",
    from: "Built-in agent",
    time: "14:12",
  },
  {
    id: "n2",
    icon: <KeyRound />,
    tone: "bg-primary-soft text-primary",
    title: "Which coupon code should I use?",
    from: "Claude via MCP",
    time: "14:03",
  },
  {
    id: "n3",
    icon: <MessageCircle />,
    tone: "bg-ok-soft text-ok",
    title: "Mira: Are we still on for dinner tonight?",
    from: "Chatterly",
    time: "14:05",
  },
]

interface Server {
  id: string
  name: string
  role: string
  up: string
  cpu: number[]
  cpuNow: number
  temp: string
  ramUsed: number
  ramTotal: number
  diskUsed: number
  diskTotal: number
  net: string
  devices: number
  agents: number
  warn?: string
}

const servers: Server[] = [
  {
    id: "lab",
    name: "lab.example.net",
    role: "Primary",
    up: "21 d",
    cpu: [22, 30, 28, 41, 55, 38, 34, 46, 62, 48, 40, 37],
    cpuNow: 37,
    temp: "54 °C",
    ramUsed: 21.8,
    ramTotal: 32,
    diskUsed: 312,
    diskTotal: 512,
    net: "18 Mb/s",
    devices: 2,
    agents: 1,
  },
  {
    id: "home",
    name: "home-box",
    role: "Node",
    up: "4 d",
    cpu: [10, 12, 9, 14, 18, 11, 15, 13, 22, 19, 16, 12],
    cpuNow: 12,
    temp: "47 °C",
    ramUsed: 7,
    ramTotal: 16,
    diskUsed: 201,
    diskTotal: 256,
    net: "3 Mb/s",
    devices: 1,
    agents: 1,
    warn: "Disk 79% full",
  },
]

const today: CalendarEvent[] = [
  { id: "h0", title: "Design review: device stage", start: at(13, 45), end: at(15), tone: "primary" },
  { id: "h1", title: "Parcel EX-2041 arrives", start: at(16), end: at(18), tone: "warn" },
  { id: "h2", title: "Dinner at Café Example", start: at(19), end: at(21), tone: "ok" },
]

function SectionTitle({ id, children, side }: { id?: string; children: ReactNode; side?: ReactNode }) {
  return (
    <div className="flex min-h-7 min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
      <h2 id={id} className="min-w-0 flex-1 truncate text-sm font-semibold">
        {children}
      </h2>
      {side && <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">{side}</span>}
    </div>
  )
}

function SummaryRow() {
  return (
    <section aria-label="Summary" className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-3.5">
      {summaries.map((s) => (
        <WidgetCard key={s.id} title={s.label} icon={s.icon} accent={s.accent} tone={s.tone}>
          <div className="mt-1.5 flex min-w-0 items-end justify-between gap-2">
            <span className="min-w-0 truncate text-3xl leading-none font-semibold tracking-tight tabular-nums">
              {s.value}
            </span>
            {s.visual}
          </div>
          <p className={s.bad ? "mt-1 text-xs font-medium text-danger" : "mt-1 text-xs text-(--wa-muted)"}>
            {s.caption}
          </p>
        </WidgetCard>
      ))}
    </section>
  )
}

const bellIcon = <Bell />
const needsBadge = (
  <Tag tone="agent" size="sm" className="tabular-nums">
    {needs.length}
  </Tag>
)
const onlineDot = <StatusDot status="ok" label="Online" />
const emptyIcon = <LayoutGrid />
const askButton = (
  <Button variant="agent" onClick={fn()}>
    <Sparkles aria-hidden />
    Ask an agent for a widget
  </Button>
)
const calendarButton = (
  <Button variant="ghost" size="sm" onClick={fn()}>
    Calendar
  </Button>
)

function NeedsYou() {
  return (
    <WidgetCard title="Needs you" icon={bellIcon} accent="agent" tone="tint" badge={needsBadge}>
      <ul className="mt-2 grid min-w-0 gap-1">
        {needs.map((n) => (
          <li key={n.id} className="min-w-0">
            <Button
              variant="ghost"
              className="h-auto w-full min-w-0 justify-start gap-2.5 px-2 py-1.5 text-start"
              onClick={fn()}
            >
              <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-md ${n.tone}`}>
                {n.icon}
              </span>
              <span className="grid min-w-0 flex-1 leading-tight">
                <span className="truncate text-sm font-medium" dir="auto" title={n.title}>
                  {n.title}
                </span>
                <span className="truncate text-xs font-normal text-muted-foreground">{n.from}</span>
              </span>
              <span className="shrink-0 text-xs font-normal text-muted-foreground tabular-nums">{n.time}</span>
            </Button>
          </li>
        ))}
      </ul>
      <Button variant="ghost" size="sm" className="mt-1 self-start" onClick={fn()}>
        Open Inbox
        <ChevronRight aria-hidden className="rtl:-scale-x-100" />
      </Button>
    </WidgetCard>
  )
}

function ServerCard({ server }: { server: Server }) {
  const ramShare = server.ramUsed / server.ramTotal
  const diskShare = server.diskUsed / server.diskTotal
  const role = useMemo(() => <Tag size="sm">{server.role}</Tag>, [server.role])
  return (
    <WidgetCard title={server.name} icon={onlineDot} accent="primary" badge={role}>
      <p className="text-2xs text-muted-foreground tabular-nums">up {server.up}</p>
      <div className="mt-1 flex min-w-0 items-baseline justify-between gap-2">
        <WidgetStat value={`${server.cpuNow}%`} unit="CPU" className="mt-0" />
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{server.temp}</span>
      </div>
      <WidgetChart kind="spark" values={server.cpu} label={`CPU load on ${server.name}`} className="h-11" />
      <div className="mt-2 grid min-w-0 grid-cols-2 gap-3">
        <div className="grid min-w-0 gap-1 text-xs">
          <span className="text-muted-foreground">Memory</span>
          <span className="tabular-nums">
            {server.ramUsed.toFixed(1)}
            <span className="text-muted-foreground"> / {server.ramTotal} GB</span>
          </span>
          <Meter value={ramShare} max={1} label={`Memory on ${server.name}`} tone="agent" />
        </div>
        <div className="grid min-w-0 gap-1 text-xs">
          <span className="text-muted-foreground">Disk</span>
          <span className="tabular-nums">
            {server.diskUsed}
            <span className="text-muted-foreground"> / {server.diskTotal} GB</span>
          </span>
          <Meter value={diskShare} max={1} label={`Disk on ${server.name}`} thresholds={{ warn: 0.75 }} />
        </div>
      </div>
      <p className="mt-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums [&_svg]:size-3.5">
        <span className="flex items-center gap-1" title="Devices">
          <Smartphone aria-label="Devices" />
          {server.devices}
        </span>
        <span className="flex items-center gap-1" title="Agents">
          <Bot aria-label="Agents" />
          {server.agents}
        </span>
        <span className="flex items-center gap-1" title="Network">
          <Globe aria-label="Network" />
          {server.net}
        </span>
      </p>
      {server.warn && (
        <Button variant="ghost" size="sm" className="mt-2 w-full justify-start bg-warn-soft text-warn" onClick={fn()}>
          <TriangleAlert aria-hidden />
          <span className="min-w-0 flex-1 truncate text-start">{server.warn}</span>
          <span className="font-semibold">Clean up</span>
          <ChevronRight aria-hidden className="rtl:-scale-x-100" />
        </Button>
      )}
    </WidgetCard>
  )
}

function HomeWidget({
  spec,
  look,
  arrange,
  onLook,
  onRemove,
}: {
  spec: WidgetSpec
  look: Look
  arrange: boolean
  onLook: (look: Look) => void
  onRemove: () => void
}) {
  const menu = useMemo(
    () =>
      arrange ? (
        <IconButton label={`Remove ${spec.title}`} size="sm" onClick={onRemove}>
          <X />
        </IconButton>
      ) : (
        <WidgetMenu spec={spec} look={look} onLook={onLook} onRemove={onRemove} />
      ),
    [arrange, spec, look, onLook, onRemove],
  )
  return (
    <WidgetCard
      title={spec.title}
      icon={spec.icon}
      accent={spec.accent}
      tone={look.tone}
      size={look.size}
      hideHeader={spec.hideHeader}
      aria-label={`${spec.title}, by ${spec.by}`}
      menu={menu}
    >
      {spec.body}
    </WidgetCard>
  )
}

function HomePage({ initialArrange = false, empty = false }: { initialArrange?: boolean; empty?: boolean }) {
  const [arrange, setArrange] = useState(initialArrange)
  const [removed, setRemoved] = useState<readonly string[]>(empty ? widgets.map((w) => w.id) : [])
  const [looks, setLooks] = useState<Record<string, Look>>({})
  const shown = widgets.filter((w) => !removed.includes(w.id))
  const remove = (id: string) => setRemoved((r) => [...r, id])
  const arrangeButton = useMemo(
    () => (
      <Button
        size="sm"
        variant={arrange ? "primary" : "secondary"}
        aria-pressed={arrange}
        onClick={() => setArrange((a) => !a)}
      >
        {arrange ? <Check aria-hidden /> : <LayoutGrid aria-hidden />}
        {arrange ? "Done" : "Arrange"}
      </Button>
    ),
    [arrange],
  )
  return (
    <PageShell
      section="home"
      title="Overview"
      subtitle="Friday, 4 December · 14:20"
      status={`${shown.length} widgets · ${servers.length} servers`}
      actions={arrangeButton}
    >
      <div className="grid min-w-0 gap-6 p-5">
        <SummaryRow />
        <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <section aria-labelledby="home-widgets" className="grid min-w-0 gap-3">
            <SectionTitle id="home-widgets" side="Made by agents and you">
              Widgets
            </SectionTitle>
            {shown.length === 0 && !arrange ? (
              <Empty
                icon={emptyIcon}
                title="No widgets yet"
                description="Ask an agent to pin something here, like a balance or a barcode."
                action={askButton}
              />
            ) : (
              <div className="grid min-w-0 auto-rows-42 grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-3.5">
                {shown.map((w) => (
                  <HomeWidget
                    key={w.id}
                    spec={w}
                    look={looks[w.id] ?? { size: w.size, tone: w.tone }}
                    arrange={arrange}
                    onLook={(next) => setLooks((l) => ({ ...l, [w.id]: next }))}
                    onRemove={() => remove(w.id)}
                  />
                ))}
                {arrange && (
                  <Button
                    variant="ghost"
                    className="h-full flex-col gap-2 rounded-3xl border-2 border-dashed border-border text-muted-foreground"
                    onClick={fn()}
                  >
                    <Plus aria-hidden />
                    <span className="max-w-full truncate">Ask an agent for a widget</span>
                  </Button>
                )}
              </div>
            )}
          </section>
          <aside aria-label="Today and servers" className="grid min-w-0 gap-4">
            <NeedsYou />
            <section aria-labelledby="home-servers" className="grid min-w-0 gap-3">
              <SectionTitle id="home-servers" side={`${servers.length} connected`}>
                Servers
              </SectionTitle>
              {servers.map((s) => (
                <ServerCard key={s.id} server={s} />
              ))}
            </section>
            <section aria-labelledby="home-today" className="grid min-w-0 gap-2">
              <SectionTitle id="home-today" side={calendarButton}>
                Today
              </SectionTitle>
              {today.map((e) => (
                <EventCard key={e.id} event={e} now={now} timeZone={zone} onSelect={fn()} />
              ))}
            </section>
          </aside>
        </div>
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Overview",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <HomePage /> }

export const Arranging: Story = { render: () => <HomePage initialArrange /> }

export const NoWidgets: Story = { render: () => <HomePage empty /> }
