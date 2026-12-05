import { sampleBars, sampleMatrix } from "@popcan/storybook-kit"
import {
  Button,
  CountBadge,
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
  WalletFace,
  WidgetCaption,
  WidgetCard,
  WidgetChart,
  WidgetCode,
  WidgetCta,
  WidgetDeviceDots,
  WidgetGallery,
  WidgetIconStack,
  WidgetList,
  WidgetMiniBars,
  WidgetProgress,
  WidgetRing,
  WidgetShortcuts,
  WidgetStat,
  WidgetSummary,
  WidgetText,
  type CalendarEvent,
  type WidgetAccent,
  type WidgetListItem,
  type WidgetShortcut,
  type WidgetShot,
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
const shotSrc = (shade: number) =>
  `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 9'><rect width='16' height='9' opacity='.${shade}'/><rect x='4' y='2' width='8' height='1' opacity='.4'/><rect x='4' y='4' width='6' height='1' opacity='.3'/></svg>`

interface WidgetSpec {
  id: string
  title: string
  icon: ReactNode
  accent: WidgetAccent
  tone: WidgetTone
  size: WidgetSize
  by: string
  at?: string
  hideHeader?: boolean
  flush?: boolean
  body: ReactNode
}

const parcels: WidgetListItem[] = [
  { id: "p1", title: "EX-2041", detail: "Out for delivery", value: "Today 16–18", status: "warn", statusLabel: "Due" },
  { id: "p2", title: "EX-1988", detail: "Ready", value: "Locker 14", status: "ok", statusLabel: "Ready" },
  { id: "p3", title: "EX-2102", detail: "In transit", value: "Dec 9", status: "off", statusLabel: "Waiting" },
]

const shortcuts: WidgetShortcut[] = [
  { id: "promos", label: "Promos", icon: <Play />, accent: "ok", title: "greenleaf/activate-promos.ts" },
  { id: "backup", label: "Back up", icon: <HardDriveDownload />, accent: "primary", title: "system/daily-backup.ts" },
  { id: "clear", label: "Clear", icon: <Bell />, accent: "warn", title: "system/clear-notifications.ts" },
  { id: "parcels", label: "Parcels", icon: <Package />, accent: "agent", title: "parcelo/track-parcels.ts" },
]

const shots: WidgetShot[] = [
  { id: "g1", label: "Offers tab", failed: true, src: shotSrc(3) },
  { id: "g2", label: "Sign-in wall", failed: true, src: shotSrc(4) },
  { id: "g3", label: "Coupon field", src: shotSrc(2) },
  { id: "g4", label: "Cart", src: shotSrc(5) },
  { id: "g5", label: "Card screen", src: shotSrc(3) },
  { id: "g6", label: "Promo list", src: shotSrc(4) },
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
    at: "14:03",
    body: (
      <>
        <WidgetStat value="18,450" unit="pts" delta="+1,200" caption="this week" />
        <WidgetChart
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
    at: "14:03",
    hideHeader: true,
    flush: true,
    body: (
      <WalletFace
        fill
        color="green"
        name="Greenleaf Market"
        subtitle="Gold member"
        code={<WidgetCode kind="barcode" bars={cardBars} label="Greenleaf card barcode" caption="GL 4400 1234 5678" />}
      />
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
    hideHeader: true,
    body: <WidgetCta icon={<Camera />} text="Scan the QR at the till" action="Scan" onAction={fn()} />,
  },
  {
    id: "w4",
    title: "Grocery spend",
    icon: <Zap />,
    accent: "primary",
    tone: "plain",
    size: "l",
    by: "Built-in agent",
    at: "08:00",
    body: (
      <>
        <WidgetStat value="€120" caption="this week · budget €120" />
        <WidgetChart
          kind="bar"
          values={[84, 112, 96, 140, 101, 88, 120]}
          labels={["O20", "O27", "N3", "N10", "N17", "N24", "D1"]}
          label="Grocery spend per week"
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
    body: <WidgetShortcuts items={shortcuts} onRun={runSkill} />,
  },
  {
    id: "w6",
    title: "Parcels",
    icon: <Package />,
    accent: "warn",
    tone: "plain",
    size: "m",
    by: "Built-in agent",
    at: "14:00",
    body: <WidgetList items={parcels} mono />,
  },
  {
    id: "w7",
    title: "From the agent",
    icon: <MessageCircle />,
    accent: "primary",
    tone: "tint",
    size: "s",
    by: "Claude via MCP",
    at: "13:10",
    body: <WidgetText>Milk is €0.99 at Greenleaf until Sunday. Added to Shopping.</WidgetText>,
  },
  {
    id: "w8",
    title: "Gym entry",
    icon: <Globe />,
    accent: "danger",
    tone: "plain",
    size: "s",
    by: "Built-in agent",
    at: "07:30",
    hideHeader: true,
    body: (
      <>
        <WidgetCode kind="qr" modules={gymQr} label="Gym entry code" />
        <WidgetCaption title="Gym entry" detail="Valid today" />
      </>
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
    at: "Today",
    body: <WidgetGallery items={shots} onOpen={fn()} />,
  },
  {
    id: "w10",
    title: "Steps",
    icon: <Star />,
    accent: "ok",
    tone: "plain",
    size: "s",
    by: "FitTrail skill",
    at: "14:15",
    hideHeader: true,
    body: (
      <>
        <div className="flex min-w-0 items-start justify-between gap-1.5">
          <WidgetStat value="7,812" caption="of 10,000" className="mt-0.5" />
          <WidgetRing value={78} label="78% of the daily goal" className="mt-1.5" />
        </div>
        <WidgetCaption title="Steps" />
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
    at: "live",
    hideHeader: true,
    body: (
      <WidgetProgress
        value={6}
        max={7}
        label="Promos activated"
        valueText="6"
        suffix="/7"
        caption={<WidgetCaption title="Promos" detail="activated" className="pt-1" />}
        className="mt-1"
      />
    ),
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

const deviceDots = [
  { id: "pixel", label: "Pixel-ish 6.1″, online", icon: <Smartphone />, on: true },
  { id: "daily", label: "Daily, online", icon: <Smartphone />, on: true },
  { id: "tablet", label: "Tablet 11″, stopped", icon: <Tablet />, on: false },
]

const inboxIcons = [
  { id: "shield", icon: <ShieldCheck /> },
  { id: "key", icon: <KeyRound /> },
  { id: "chat", icon: <MessageCircle /> },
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
    visual: <WidgetDeviceDots devices={deviceDots} />,
  },
  {
    id: "agent",
    label: "Agents",
    icon: <Bot />,
    value: "4",
    caption: "working now",
    accent: "agent",
    tone: "solid",
    visual: (
      <WidgetChart values={[2, 3, 3, 5, 4, 6, 5, 7, 6, 8, 7, 9]} label="Agent runs today" className="h-8.5 w-24" />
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
    visual: <WidgetMiniBars values={[3, 5, 2, 4, 6, 1, 3, 5, 2, 4]} alert={5} label="Task runs per hour, one failed" />,
  },
  {
    id: "inbox",
    label: "Inbox",
    icon: <Bell />,
    value: "3",
    caption: "need you",
    accent: "warn",
    tone: "tint",
    visual: <WidgetIconStack icons={inboxIcons} />,
  },
  {
    id: "backups",
    label: "Backups",
    icon: <HardDriveDownload />,
    value: "04:00",
    caption: "all devices ok",
    accent: "ok",
    tone: "plain",
    visual: <WidgetRing value={100} label="All devices backed up" className="size-8" />,
  },
]

const needs = [
  {
    id: "n1",
    icon: <ShieldCheck />,
    tone: "text-agent inset-ring-agent/25",
    title: "Allow a payment step?",
    from: "Built-in agent",
    time: "14:12",
  },
  {
    id: "n2",
    icon: <KeyRound />,
    tone: "text-primary inset-ring-primary/25",
    title: "Which coupon code should I use?",
    from: "Claude via MCP",
    time: "14:03",
  },
  {
    id: "n3",
    icon: <MessageCircle />,
    tone: "text-ok inset-ring-ok/25",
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
    <div className="flex min-h-6 min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
      <h2 id={id} className="min-w-0 flex-1 truncate text-label font-semibold text-muted-foreground">
        {children}
      </h2>
      {side && (
        <span className="flex min-w-0 items-center gap-2 text-label font-medium text-muted-foreground">{side}</span>
      )}
    </div>
  )
}

function SummaryRow() {
  return (
    <section aria-label="Summary" className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-3.5">
      {summaries.map((s) => (
        <WidgetSummary
          key={s.id}
          title={s.label}
          icon={s.icon}
          value={s.value}
          caption={s.caption}
          captionTone={s.bad ? "danger" : "muted"}
          visual={s.visual}
          accent={s.accent}
          tone={s.tone}
          onClick={fn()}
        />
      ))}
    </section>
  )
}

const bellIcon = <Bell />
const needsCount = (
  <CountBadge
    count={needs.length}
    label={`${needs.length} need you`}
    tone="agent"
    className="ms-auto min-w-5 px-1.75"
  />
)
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
    <WidgetCard title="Needs you" icon={bellIcon} accent="agent" tone="tint" aside={needsCount} className="gap-1.5">
      <ul className="-mx-1.5 mt-1 grid min-w-0 gap-1">
        {needs.map((n) => (
          <li key={n.id} className="min-w-0">
            <button
              type="button"
              onClick={fn()}
              className="squircle grid min-h-12 w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 rounded-2xl p-1.5 text-start not-disabled:hover:bg-surface/60"
            >
              <span
                aria-hidden
                className={`squircle grid size-7.5 place-items-center rounded-lg bg-surface inset-ring-[0.5px] [&_svg]:size-3.5 ${n.tone}`}
              >
                {n.icon}
              </span>
              <span className="grid min-w-0 leading-tight">
                <span className="truncate text-body font-medium" dir="auto" title={n.title}>
                  {n.title}
                </span>
                <span className="truncate text-label text-muted-foreground">{n.from}</span>
              </span>
              <span className="self-start pt-1 text-2xs text-muted-foreground tabular-nums">{n.time}</span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={fn()}
        className="mt-0.5 inline-flex items-center gap-0.5 self-start rounded-sm py-1 text-xs font-semibold text-[color-mix(in_oklab,var(--color-agent)_80%,var(--color-foreground))] [&_svg]:size-3.5 rtl:[&_svg]:-scale-x-100"
      >
        Open Inbox
        <ChevronRight aria-hidden />
      </button>
    </WidgetCard>
  )
}

const onlineDot = <StatusDot status="ok" label="Online" />

function ServerCard({ server }: { server: Server }) {
  const role = useMemo(() => <Tag>{server.role}</Tag>, [server.role])
  const up = useMemo(
    () => <span className="pe-1.5 pt-1.5 text-2xs text-muted-foreground tabular-nums">up {server.up}</span>,
    [server.up],
  )
  return (
    <WidgetCard title={server.name} icon={onlineDot} mono aside={role} badge={up} className="gap-1.5 pb-3">
      <div className="flex min-w-0 items-baseline justify-between gap-2">
        <WidgetStat value={`${server.cpuNow}%`} unit="CPU" />
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{server.temp}</span>
      </div>
      <WidgetChart
        values={server.cpu}
        label={`CPU load on ${server.name}`}
        className="-mx-3.5 h-11 min-h-0 flex-none"
      />
      <div className="mt-1 grid min-w-0 grid-cols-2 gap-3">
        <Usage
          label="Memory"
          used={server.ramUsed.toFixed(1)}
          total={`${server.ramTotal} GB`}
          share={server.ramUsed / server.ramTotal}
          tone="agent"
          meterLabel={`Memory on ${server.name}`}
        />
        <Usage
          label="Disk"
          used={String(server.diskUsed)}
          total={`${server.diskTotal} GB`}
          share={server.diskUsed / server.diskTotal}
          meterLabel={`Disk on ${server.name}`}
        />
      </div>
      <p className="mt-1 flex min-w-0 flex-wrap gap-1.5 text-label text-muted-foreground tabular-nums [&_svg]:size-3.5">
        <span className="flex min-h-6 items-center gap-1 rounded-full bg-surface-2 px-2" title="Devices">
          <Smartphone aria-label="Devices" />
          {server.devices}
        </span>
        <span className="flex min-h-6 items-center gap-1 rounded-full bg-surface-2 px-2" title="Agents">
          <Bot aria-label="Agents" />
          {server.agents}
        </span>
        <span className="flex min-h-6 items-center gap-1 rounded-full bg-surface-2 px-2" title="Network">
          <Globe aria-label="Network" />
          {server.net}
        </span>
      </p>
      {server.warn && (
        <button
          type="button"
          onClick={fn()}
          className="squircle mt-1 flex min-w-0 items-center gap-1.5 rounded-xl bg-warn-soft px-2.5 py-2 text-start text-xs text-warn shadow-raise [&_svg]:size-3.5 [&_svg]:shrink-0 rtl:[&>svg:last-child]:-scale-x-100"
        >
          <TriangleAlert aria-hidden />
          <span className="min-w-0 flex-1 truncate">{server.warn}</span>
          <b className="font-semibold">Clean up</b>
          <ChevronRight aria-hidden />
        </button>
      )}
    </WidgetCard>
  )
}

function Usage({
  label,
  used,
  total,
  share,
  tone,
  meterLabel,
}: {
  label: string
  used: string
  total: string
  share: number
  tone?: "agent"
  meterLabel: string
}) {
  return (
    <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-1.5 gap-y-1 text-2xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="justify-self-end truncate text-xs font-semibold tabular-nums">
        {used}
        <span className="text-2xs font-normal text-muted-foreground"> / {total}</span>
      </span>
      <Meter
        value={share}
        max={1}
        label={meterLabel}
        tone={tone}
        thresholds={tone ? undefined : { warn: 0.75 }}
        className="col-span-2"
      />
    </div>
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
      flush={spec.flush}
      maker={spec.by === "You" ? undefined : spec.by}
      updated={spec.at}
      aria-label={`${spec.title}, by ${spec.by}`}
      menu={menu}
      menuShown={arrange}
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
        variant={arrange ? "primary" : "flat"}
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
      <div className="grid min-w-0 gap-4.5 px-4.5 py-4">
        <SummaryRow />
        <div className="grid min-w-0 items-start gap-4.5 xl:grid-cols-[minmax(0,1fr)_21.25rem]">
          <section aria-labelledby="home-widgets" className="grid min-w-0 gap-2">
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
                  <button
                    type="button"
                    onClick={fn()}
                    className="squircle grid min-w-0 content-center justify-items-center gap-1.5 rounded-3xl border-[1.5px] border-dashed border-border p-3.5 text-center font-medium text-muted-foreground not-disabled:hover:bg-hover [&_svg]:size-5"
                  >
                    <Plus aria-hidden />
                    <span className="max-w-full">Ask an agent for a widget</span>
                  </button>
                )}
              </div>
            )}
          </section>
          <aside aria-label="Today and servers" className="grid min-w-0 content-start gap-2">
            <NeedsYou />
            <section aria-labelledby="home-servers" className="mt-2 grid min-w-0 gap-2">
              <SectionTitle id="home-servers" side={`${servers.length} connected`}>
                Servers
              </SectionTitle>
              {servers.map((s) => (
                <ServerCard key={s.id} server={s} />
              ))}
            </section>
            <section aria-labelledby="home-today" className="mt-4 grid min-w-0 gap-2">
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
