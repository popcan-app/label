import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Field,
  IconButton,
  Input,
  Meter,
  RadioGroup,
  RadioGroupItem,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SettingsGroup,
  SettingsRow,
  SpendBreakdown,
  StatusDot,
  Switch,
  Tag,
  type SpendItem,
  type TagProps,
} from "@popcan/ui"
import {
  AppWindow as AppIcon,
  ArrowRight,
  ArrowRightLeft,
  ChevronDown,
  Clock,
  Code,
  FileText,
  Gauge,
  Globe,
  Link,
  Lock,
  MoreHorizontal,
  Network,
  Pencil,
  Plug,
  Plus,
  Shield,
  ShieldAlert,
  ShieldOff,
  Smartphone,
  Trash2,
  User,
  X,
  type LucideIcon,
} from "lucide-react"
import { useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type NetworkTab = "dns" | "vpn" | "route"

interface Resolver {
  id: string
  name: string
  addr: string
  tags: readonly [string, NonNullable<TagProps["tone"]>][]
}

const RESOLVERS: readonly Resolver[] = [
  { id: "default", name: "Server default", addr: "From the server's network", tags: [] },
  {
    id: "cloudflare",
    name: "Swift DNS",
    addr: "192.0.2.1 · 192.0.2.2",
    tags: [
      ["Fast", "primary"],
      ["No logs", "ok"],
    ],
  },
  { id: "google", name: "Big Resolver", addr: "198.51.100.8 · 198.51.100.9", tags: [["Fast", "primary"]] },
  { id: "quad9", name: "Guard DNS", addr: "203.0.113.9 · 203.0.113.10", tags: [["Blocks malware", "warn"]] },
  {
    id: "adguard",
    name: "Quiet DNS",
    addr: "192.0.2.14 · 192.0.2.15",
    tags: [
      ["Blocks ads", "agent"],
      ["Blocks trackers", "agent"],
    ],
  },
  {
    id: "mullvad",
    name: "Private DNS",
    addr: "198.51.100.2",
    tags: [
      ["Blocks ads", "agent"],
      ["No logs", "ok"],
    ],
  },
  { id: "custom", name: "Custom", addr: "Your own servers", tags: [] },
]

const DEVICES = [
  { id: "pixel", name: "Pixel-ish 6.1″", server: "lab.example.net" },
  { id: "tablet", name: "Tablet 11″", server: "lab.example.net" },
  { id: "daily", name: "Daily", server: "home-box" },
] as const

interface Vpn {
  id: string
  name: string
  kind: string
  loc: string
  flag: string
  on: boolean
  ms: number | null
  ip: string
  rx: string
}

const VPNS: readonly Vpn[] = [
  {
    id: "wg-home",
    name: "Home router",
    kind: "WireGuard · manual",
    loc: "Example City",
    flag: "LAN",
    on: true,
    ms: 12,
    ip: "198.51.100.24",
    rx: "1.4 GB",
  },
  {
    id: "mullvad-nl",
    name: "Mullvad · Amsterdam",
    kind: "WireGuard · Mullvad account",
    loc: "Netherlands",
    flag: "NL",
    on: true,
    ms: 28,
    ip: "198.51.100.87",
    rx: "3.2 GB",
  },
  {
    id: "proton-us",
    name: "Proton VPN · New York",
    kind: "WireGuard · Proton account",
    loc: "United States",
    flag: "US",
    on: true,
    ms: 94,
    ip: "203.0.113.40",
    rx: "820 MB",
  },
  {
    id: "ts-exit",
    name: "Tailscale exit node",
    kind: "Tailnet · laptop",
    loc: "Travel",
    flag: "TS",
    on: false,
    ms: null,
    ip: "—",
    rx: "0",
  },
]

interface Exit {
  label: string
  tone: NonNullable<TagProps["tone"]>
  icon: LucideIcon
}

const EXITS: Record<string, Exit> = {
  direct: { label: "Direct", tone: "ok", icon: Globe },
  block: { label: "Block", tone: "danger", icon: X },
  ...Object.fromEntries(VPNS.map((v) => [v.id, { label: v.name, tone: "primary", icon: Lock } satisfies Exit])),
}

const EXIT_ORDER = ["direct", ...VPNS.map((v) => v.id), "block"]

type WhenKind = "app" | "dev" | "geo" | "domain" | "net" | "time"

const WHEN: Record<WhenKind, { icon: LucideIcon; label: string }> = {
  app: { icon: AppIcon, label: "App" },
  dev: { icon: Smartphone, label: "Device" },
  geo: { icon: Globe, label: "Destination country" },
  domain: { icon: Link, label: "Domain" },
  net: { icon: Network, label: "IP range" },
  time: { icon: Clock, label: "Time" },
}

interface Rule {
  id: string
  on: boolean
  when: readonly [WhenKind, string][]
  to: string
  note?: string
  hits: string
}

const RULES: readonly Rule[] = [
  { id: "r1", on: true, when: [["app", "Bankly"]], to: "direct", note: "Banks flag VPN addresses", hits: "212 today" },
  { id: "r2", on: true, when: [["net", "Local network"]], to: "direct", hits: "5,840 today" },
  {
    id: "r3",
    on: true,
    when: [
      ["app", "Test Shop"],
      ["domain", "*.ads.example"],
    ],
    to: "block",
    note: "Both must match",
    hits: "96 today",
  },
  { id: "r4", on: true, when: [["dev", "Tablet 11″"]], to: "mullvad-nl", hits: "3,102 today" },
  {
    id: "r5",
    on: true,
    when: [["geo", "United States"]],
    to: "proton-us",
    note: "Where the request goes",
    hits: "1,377 today",
  },
  { id: "r6", on: true, when: [["domain", "*.streambox.example"]], to: "proton-us", hits: "640 today" },
  {
    id: "r7",
    on: false,
    when: [
      ["dev", "Daily"],
      ["time", "22:00–07:00"],
    ],
    to: "wg-home",
    hits: "Off",
  },
]

const SHARE: readonly SpendItem[] = [
  { id: "direct", label: "Direct", value: 5278, tone: "ok" },
  { id: "mullvad", label: "Mullvad · Amsterdam", value: 2184, tone: "primary" },
  { id: "proton", label: "Proton VPN · New York", value: 1183, tone: "agent" },
  { id: "blocked", label: "Blocked", value: 455, tone: "danger" },
]

const RECENT_BLOCKED = [
  { domain: "ads.example.net", app: "Greenleaf Market", device: "Pixel-ish 6.1″", time: "14:21" },
  { domain: "telemetry.example.org", app: "StreamBox", device: "Tablet 11″", time: "14:20" },
  { domain: "pixel.example.com", app: "Newsly", device: "Daily", time: "14:18" },
] as const

const TEST_APPS = ["StreamBox", "Bankly", "Test Shop", "Chatterly"] as const

const box = "min-w-0 rounded-xl bg-surface shadow-card inset-ring inset-ring-border/70"

function formatTraffic(mb: number): string {
  return `${(mb / 1000).toFixed(1)} GB`
}

function exitOf(id: string): Exit {
  return EXITS[id] ?? { label: id, tone: "neutral", icon: Globe }
}

function ExitTag({ id }: { id: string }) {
  const exit = exitOf(id)
  const Icon = exit.icon
  return (
    <Tag tone={exit.tone} title={exit.label}>
      <Icon aria-hidden />
      <span className="min-w-0 truncate">{exit.label}</span>
    </Tag>
  )
}

function Choice({ label, value, options }: { label: string; value: string; options: readonly string[] }) {
  return (
    <Select defaultValue={value} onValueChange={fn()}>
      <SelectTrigger aria-label={label} className="w-44" />
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function DnsStats() {
  const stats = [
    ["12,408", "queries today"],
    ["1,932", "blocked · 15.6%"],
    ["18 ms", "average answer"],
  ] as const
  return (
    <section aria-label="DNS today" className={`${box} grid gap-3 p-4`}>
      <div className="flex min-w-0 flex-wrap gap-x-8 gap-y-2">
        {stats.map(([value, caption]) => (
          <div key={caption} className="grid min-w-0">
            <span className="text-lg font-semibold tabular-nums">{value}</span>
            <span className="truncate text-xs text-muted-foreground">{caption}</span>
          </div>
        ))}
      </div>
      <Meter value={15.6} label="Queries blocked" valueText="15.6% of queries blocked" tone="agent" />
    </section>
  )
}

function resolverDetails(r: Resolver): ReactNode {
  return (
    <span className="grid min-w-0 gap-1.5">
      <span className="truncate font-mono" title={r.addr}>
        {r.addr}
      </span>
      <span className="flex min-w-0 flex-wrap gap-1">
        {r.tags.length === 0 ? (
          <span>No filtering</span>
        ) : (
          r.tags.map(([text, tone]) => (
            <Tag key={text} tone={tone} size="sm">
              {text}
            </Tag>
          ))
        )}
      </span>
    </span>
  )
}

function blockedDomain(domain: string): ReactNode {
  return <span className="font-mono">{domain}</span>
}

function blockedDetail(q: (typeof RECENT_BLOCKED)[number]): ReactNode {
  return (
    <>
      {q.app} · {q.device} · <span className="tabular-nums">{q.time}</span>
    </>
  )
}

const shieldIcon = <Shield />
const malwareIcon = <ShieldAlert />
const adultIcon = <ShieldOff />
const blockedIcon = <X />
const fullLogAction = (
  <Button size="sm" variant="ghost" onClick={fn()}>
    Full log
  </Button>
)

function DnsView({ resolver, onResolver }: { resolver: string; onResolver: (id: string) => void }) {
  return (
    <>
      <DnsStats />
      <section className="grid min-w-0 gap-1.5">
        <h2 className="ps-1 text-xs font-semibold text-muted-foreground">Resolver</h2>
        <RadioGroup
          aria-label="DNS resolver"
          value={resolver}
          onValueChange={onResolver}
          className="grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]"
        >
          {RESOLVERS.map((r) => (
            <RadioGroupItem
              key={r.id}
              value={r.id}
              label={r.name}
              description={resolverDetails(r)}
              className={`${box} p-3 has-data-[state=checked]:inset-ring-2 has-data-[state=checked]:inset-ring-primary`}
            />
          ))}
        </RadioGroup>
      </section>
      {resolver === "custom" ? (
        <SettingsGroup title="Custom servers">
          {[
            ["Primary", "192.0.2.53"],
            ["Secondary", "192.0.2.54"],
          ].map(([label, value]) => (
            <SettingsRow key={label} label={label}>
              <Input defaultValue={value} aria-label={`${label} DNS server`} className="w-44 font-mono" />
            </SettingsRow>
          ))}
          <SettingsRow label="Add a server" description="IP address, or https:// for DNS over HTTPS">
            <Button size="sm" onClick={fn()}>
              <Plus aria-hidden />
              Add a server
            </Button>
          </SettingsRow>
        </SettingsGroup>
      ) : null}
      <SettingsGroup title="Encryption">
        <SettingsRow label="Ask over" description="Encrypted queries hide which sites devices open from the network">
          <SegmentedControl aria-label="DNS protocol" defaultValue="doh" onValueChange={fn()}>
            <SegmentedControlItem value="plain">Plain</SegmentedControlItem>
            <SegmentedControlItem value="doh">HTTPS</SegmentedControlItem>
            <SegmentedControlItem value="dot">TLS</SegmentedControlItem>
          </SegmentedControl>
        </SettingsRow>
        <SettingsRow label="Fall back to plain DNS" description="If the encrypted resolver does not answer">
          <Switch aria-label="Fall back to plain DNS" defaultChecked={false} onCheckedChange={fn()} />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Blocking">
        <SettingsRow label="Block lists" description="On top of the resolver's own filtering">
          <span className="text-sm text-muted-foreground tabular-nums">3 lists · 214,880 domains</span>
        </SettingsRow>
        <SettingsRow icon={shieldIcon} label="Ads and trackers" description="Updated today 04:00">
          <Switch aria-label="Ads and trackers" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow icon={malwareIcon} label="Malware and phishing" description="Updated today 04:00">
          <Switch aria-label="Malware and phishing" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow icon={adultIcon} label="Adult content" description="Not used">
          <Switch aria-label="Adult content" defaultChecked={false} onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow label="Always allow" description="Domains blocking never touches">
          <span className="text-sm text-muted-foreground tabular-nums">4 domains</span>
          <Button size="sm" onClick={fn()}>
            Edit
          </Button>
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Per device">
        {DEVICES.map((d) => (
          <SettingsRow key={d.id} label={d.name} description={d.server}>
            <Choice
              label={`${d.name} DNS`}
              value={d.id === "tablet" ? "Swift DNS" : "Same as above"}
              options={["Same as above", ...RESOLVERS.slice(1).map((r) => r.name)]}
            />
          </SettingsRow>
        ))}
      </SettingsGroup>
      <SettingsGroup title="Recent blocked" action={fullLogAction}>
        {RECENT_BLOCKED.map((q) => (
          <SettingsRow key={q.domain} icon={blockedIcon} label={blockedDomain(q.domain)} description={blockedDetail(q)}>
            <Button size="sm" variant="ghost" onClick={fn()}>
              Allow
            </Button>
          </SettingsRow>
        ))}
      </SettingsGroup>
    </>
  )
}

function VpnCard({ vpn, rules }: { vpn: Vpn; rules: number }) {
  const [on, setOn] = useState(vpn.on)
  return (
    <article aria-label={vpn.name} className={`${box} grid gap-3 p-3`}>
      <div className="flex min-w-0 items-center gap-2.5">
        <Tag tone={on ? "primary" : "neutral"} aria-hidden className="min-h-8 min-w-9 justify-center font-mono">
          {vpn.flag}
        </Tag>
        <div className="grid min-w-0 flex-1">
          <span className="truncate text-sm font-semibold" title={vpn.name} dir="auto">
            {vpn.name}
          </span>
          <span className="truncate text-xs text-muted-foreground">{vpn.kind}</span>
        </div>
        <Switch aria-label={`Connect ${vpn.name}`} checked={on} onCheckedChange={setOn} />
      </div>
      <dl className="grid min-w-0 grid-cols-3 gap-2 text-sm">
        <div className="grid min-w-0">
          <dt className="text-xs text-muted-foreground">Exit</dt>
          <dd className="truncate font-mono text-xs">{vpn.ip}</dd>
        </div>
        <div className="grid min-w-0">
          <dt className="text-xs text-muted-foreground">Ping</dt>
          <dd className="truncate tabular-nums">{vpn.ms ? `${vpn.ms} ms` : "—"}</dd>
        </div>
        <div className="grid min-w-0">
          <dt className="text-xs text-muted-foreground">Today</dt>
          <dd className="truncate tabular-nums">{vpn.rx}</dd>
        </div>
      </dl>
      <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
        <StatusDot status={on ? "ok" : "off"} label={null} />
        <span className="min-w-0 flex-1 truncate">{on ? `Connected · ${vpn.loc}` : "Off"}</span>
        <span className="shrink-0 tabular-nums">{rules} rules</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton label={`${vpn.name} menu`} size="sm">
              <MoreHorizontal aria-hidden />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={fn()}>
              <Globe aria-hidden />
              Change server
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={fn()}>
              <Gauge aria-hidden />
              Speed test
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={fn()}>
              <Code aria-hidden />
              Show config
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem tone="danger" onSelect={fn()}>
              <Trash2 aria-hidden />
              Remove
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </article>
  )
}

const ADD_CONNECTION = [
  { icon: FileText, title: "WireGuard config", text: "Import a .conf file or scan its QR" },
  { icon: FileText, title: "OpenVPN profile", text: "Import an .ovpn file" },
  { icon: User, title: "Sign in to a service", text: "Mullvad, Proton VPN and others pick servers for you" },
  { icon: Plug, title: "Tailscale exit node", text: "Use a machine on your tailnet" },
] as const

function VpnView({ rules }: { rules: readonly Rule[] }) {
  return (
    <>
      <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-3">
        {VPNS.map((v) => (
          <VpnCard key={v.id} vpn={v} rules={rules.filter((r) => r.to === v.id && r.on).length} />
        ))}
      </div>
      <section className="grid min-w-0 gap-1.5">
        <h2 className="ps-1 text-xs font-semibold text-muted-foreground">Add a connection</h2>
        <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-2">
          {ADD_CONNECTION.map((a) => {
            const Icon = a.icon
            return (
              <Button
                key={a.title}
                onClick={fn()}
                className="min-h-14 justify-start gap-3 px-3 py-2.5 text-start whitespace-normal"
              >
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-md bg-primary-soft text-primary"
                >
                  <Icon />
                </span>
                <span className="grid min-w-0 flex-1">
                  <span className="truncate">{a.title}</span>
                  <span className="text-xs font-normal text-muted-foreground">{a.text}</span>
                </span>
              </Button>
            )
          })}
        </div>
      </section>
      <SettingsGroup title="Safety">
        <SettingsRow
          label="Kill switch"
          description="If a VPN drops, traffic routed to it stops instead of going direct"
        >
          <Switch aria-label="Kill switch" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow label="Use the VPN's DNS" description="Queries leave through the same tunnel">
          <Switch aria-label="Use the VPN's DNS" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow label="Reconnect after">
          <Choice label="Reconnect after" value="10 s" options={["5 s", "10 s", "30 s", "Never"]} />
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

function ExitItems({ value, onValueChange }: { value: string; onValueChange: (id: string) => void }) {
  return (
    <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
      {EXIT_ORDER.map((id) => (
        <DropdownMenuRadioItem key={id} value={id}>
          {exitOf(id).label}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  )
}

interface RuleRowProps {
  rule: Rule
  index: number
  last: boolean
  onChange: (rule: Rule) => void
  onMove: (delta: number) => void
  onDelete: () => void
}

function RuleRow({ rule, index, last, onChange, onMove, onDelete }: RuleRowProps) {
  const n = index + 1
  return (
    <li
      data-state={rule.on ? "on" : "off"}
      className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5 data-[state=off]:text-muted-foreground"
    >
      <span aria-hidden className="w-4 shrink-0 text-xs text-muted-foreground tabular-nums">
        {n}
      </span>
      <div className="flex min-w-0 flex-1 basis-60 flex-wrap items-center gap-1.5">
        {rule.when.map(([kind, value], k) => {
          const Icon = WHEN[kind].icon
          return (
            <span key={`${kind}-${value}`} className="contents">
              {k > 0 ? <span className="text-xs text-muted-foreground">and</span> : null}
              <Tag tone="outline" className="min-h-6">
                <Icon aria-hidden />
                <span className="shrink-0">{WHEN[kind].label}</span>
                <span className="min-w-0 truncate font-semibold text-foreground" dir="auto" title={value}>
                  {value}
                </span>
              </Tag>
            </span>
          )
        })}
        {rule.note ? <span className="min-w-0 text-xs text-muted-foreground">{rule.note}</span> : null}
      </div>
      <ArrowRight aria-hidden className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
      <ExitTag id={rule.to} />
      <span className="w-20 shrink-0 text-end text-xs text-muted-foreground tabular-nums">{rule.hits}</span>
      <Switch aria-label={`Rule ${n}`} checked={rule.on} onCheckedChange={(on) => onChange({ ...rule, on })} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton label={`Rule ${n} menu`} size="sm">
            <MoreHorizontal aria-hidden />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={fn()}>
            <Pencil aria-hidden />
            Edit
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <ArrowRightLeft aria-hidden />
              Send to
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <ExitItems value={rule.to} onValueChange={(to) => onChange({ ...rule, to })} />
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={index === 0} onSelect={() => onMove(-1)}>
            Move up
          </DropdownMenuItem>
          <DropdownMenuItem disabled={last} onSelect={() => onMove(1)}>
            Move down
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onSelect={onDelete}>
            <Trash2 aria-hidden />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  )
}

function matchRule(rules: readonly Rule[], device: string, app: string, address: string): number {
  const host = address.trim().toLowerCase()
  const matches = ([kind, value]: readonly [WhenKind, string]) => {
    if (kind === "app") return value === app
    if (kind === "dev") return value === device
    if (kind === "domain") return host.endsWith(value.replace("*", ""))
    if (kind === "geo") return host.endsWith(".us")
    if (kind === "net") return host.startsWith("10.") || host.startsWith("192.168.")
    return false
  }
  return rules.findIndex((r) => r.on && r.when.every(matches))
}

function RouteTest({ rules, defaultExit }: { rules: readonly Rule[]; defaultExit: string }) {
  const [device, setDevice] = useState<string>("Tablet 11″")
  const [app, setApp] = useState<string>("StreamBox")
  const [address, setAddress] = useState("video.streambox.example")
  const [result, setResult] = useState<number | null>(null)
  const matched = result !== null && result >= 0 ? rules[result] : undefined
  return (
    <section className="grid min-w-0 gap-1.5">
      <h2 className="ps-1 text-xs font-semibold text-muted-foreground">Test a request</h2>
      <div className={`${box} grid gap-3 p-3`}>
        <div className="flex min-w-0 flex-wrap items-end gap-3">
          <Field label="Device" className="w-40">
            <Select value={device} onValueChange={setDevice}>
              <SelectTrigger />
              <SelectContent>
                {DEVICES.map((d) => (
                  <SelectItem key={d.id} value={d.name}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="App" className="w-40">
            <Select value={app} onValueChange={setApp}>
              <SelectTrigger />
              <SelectContent>
                {TEST_APPS.map((a) => (
                  <SelectItem key={a} value={a}>
                    {a}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Address" className="min-w-0 flex-1 basis-56">
            <Input className="font-mono" value={address} onChange={(e) => setAddress(e.target.value)} />
          </Field>
          <Button variant="primary" onClick={() => setResult(matchRule(rules, device, app, address))}>
            Test
          </Button>
        </div>
        <div aria-live="polite" className="flex min-w-0 flex-wrap items-center gap-2 text-sm empty:hidden">
          {result === null ? null : (
            <>
              <span className="text-muted-foreground">Matches</span>
              <span className="font-semibold">{matched ? `rule ${result + 1}` : "Everything else"}</span>
              <ArrowRight aria-hidden className="size-4 text-muted-foreground rtl:rotate-180" />
              <ExitTag id={matched ? matched.to : defaultExit} />
            </>
          )}
        </div>
      </div>
    </section>
  )
}

function RouteView({ rules, onRules }: { rules: readonly Rule[]; onRules: (rules: readonly Rule[]) => void }) {
  const [defaultExit, setDefaultExit] = useState("direct")
  const move = (index: number, delta: number) => {
    const next = [...rules]
    const [item] = next.splice(index, 1)
    if (!item) return
    next.splice(index + delta, 0, item)
    onRules(next)
  }
  return (
    <>
      <section className={`${box} p-4`}>
        <SpendBreakdown
          items={SHARE}
          label="Where traffic went today"
          totalLabel="Where traffic went today"
          format={formatTraffic}
        />
      </section>
      <section className="grid min-w-0 gap-1.5">
        <div className="flex min-h-6 min-w-0 flex-wrap items-center gap-x-2 gap-y-1 ps-1">
          <h2 className="text-xs font-semibold text-muted-foreground">Rules</h2>
          <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
            The first rule that matches decides
          </span>
          <Button size="sm" onClick={fn()}>
            <Plus aria-hidden />
            Add a rule
          </Button>
        </div>
        <ol aria-label="Routing rules" className={`${box} grid divide-y divide-border`}>
          {rules.map((rule, index) => (
            <RuleRow
              key={rule.id}
              rule={rule}
              index={index}
              last={index === rules.length - 1}
              onChange={(changed) => onRules(rules.map((r) => (r.id === changed.id ? changed : r)))}
              onMove={(delta) => move(index, delta)}
              onDelete={() => onRules(rules.filter((r) => r.id !== rule.id))}
            />
          ))}
          <li className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5">
            <MoreHorizontal aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 text-sm font-semibold">Everything else</span>
            <ArrowRight aria-hidden className="size-4 shrink-0 text-muted-foreground rtl:rotate-180" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost" aria-label={`Everything else goes to ${exitOf(defaultExit).label}`}>
                  <ExitTag id={defaultExit} />
                  <ChevronDown aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <ExitItems value={defaultExit} onValueChange={setDefaultExit} />
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        </ol>
      </section>
      <RouteTest rules={rules} defaultExit={defaultExit} />
    </>
  )
}

interface NetworkPageProps {
  initialTab: NetworkTab
  initialResolver: string
  initialRules: readonly Rule[]
}

function isTab(value: string): value is NetworkTab {
  return value === "dns" || value === "vpn" || value === "route"
}

function viewTabs(tab: NetworkTab, onTab: (tab: NetworkTab) => void): ReactNode {
  return (
    <SegmentedControl aria-label="Internet view" value={tab} onValueChange={(v) => isTab(v) && onTab(v)}>
      <SegmentedControlItem value="dns">DNS</SegmentedControlItem>
      <SegmentedControlItem value="vpn">VPN</SegmentedControlItem>
      <SegmentedControlItem value="route">Routing</SegmentedControlItem>
    </SegmentedControl>
  )
}

function NetworkPage({ initialTab, initialResolver, initialRules }: NetworkPageProps) {
  const [tab, setTab] = useState<NetworkTab>(initialTab)
  const [resolver, setResolver] = useState(initialResolver)
  const [rules, setRules] = useState<readonly Rule[]>(initialRules)
  const resolverName = RESOLVERS.find((r) => r.id === resolver)?.name ?? resolver
  const connected = VPNS.filter((v) => v.on).length
  return (
    <PageShell
      section="network"
      title="Internet"
      subtitle="DNS, VPN and how device traffic leaves"
      tabs={viewTabs(tab, setTab)}
      status={`DNS: ${resolverName} · ${connected} VPN connected · ${rules.filter((r) => r.on).length} rules`}
    >
      <div className="mx-auto grid max-w-4xl min-w-0 gap-5 px-4 py-5 md:px-6">
        {tab === "dns" ? <DnsView resolver={resolver} onResolver={setResolver} /> : null}
        {tab === "vpn" ? <VpnView rules={rules} /> : null}
        {tab === "route" ? <RouteView rules={rules} onRules={setRules} /> : null}
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Internet",
  component: NetworkPage,
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
  args: { initialTab: "dns", initialResolver: "adguard", initialRules: RULES },
} satisfies Meta<typeof NetworkPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomResolver: Story = {
  args: { initialResolver: "custom" },
}

export const Vpn: Story = {
  args: { initialTab: "vpn" },
}

export const Routing: Story = {
  args: { initialTab: "route" },
}
