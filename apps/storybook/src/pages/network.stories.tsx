import { sampleDevices } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Button,
  DnsStats,
  DropdownMenuItem,
  ExitTag,
  Field,
  Input,
  RadioGroup,
  RadioGroupItem,
  RoutingRuleEditor,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SettingsAction,
  SettingsGroup,
  SettingsRow,
  SettingsSelect,
  Switch,
  Tag,
  VpnConnectionCard,
  VpnImportOptions,
  findExit,
  type DnsDomainCount,
  type RouteExit,
  type RoutingRule,
  type TagProps,
  type VpnStatus,
} from "@popcan/ui"
import {
  AppWindow as AppIcon,
  ArrowRight,
  Clock,
  Code,
  FileText,
  Gauge,
  Globe,
  Link,
  Lock,
  Network,
  Plug,
  Plus,
  QrCode,
  Shield,
  ShieldAlert,
  ShieldOff,
  Smartphone,
  User,
  X,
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

const DEVICES = sampleDevices

interface Vpn {
  id: string
  name: string
  kind: string
  flag: string
  endpoint: string
  status: VpnStatus
  statusText: string
  handshake?: string
  rx?: string
  tx?: string
}

const VPNS: readonly Vpn[] = [
  {
    id: "wg-home",
    name: "Home router",
    kind: "WireGuard · manual",
    flag: "LAN",
    endpoint: "vpn.home.example:51820",
    status: "online",
    statusText: "Connected · Example City · 12 ms",
    handshake: "14 s ago",
    rx: "1.4 GB",
    tx: "220 MB",
  },
  {
    id: "mullvad-nl",
    name: "Mullvad · Amsterdam",
    kind: "WireGuard · Mullvad account",
    flag: "NL",
    endpoint: "nl-ams-wg-001.example.net:51820",
    status: "online",
    statusText: "Connected · Netherlands · 28 ms",
    handshake: "1 min ago",
    rx: "3.2 GB",
    tx: "410 MB",
  },
  {
    id: "proton-us",
    name: "Proton VPN · New York",
    kind: "WireGuard · Proton account",
    flag: "US",
    endpoint: "us-ny-12.example.org:51820",
    status: "error",
    statusText: "No handshake for 3 min · check the endpoint",
    handshake: "3 min ago",
    rx: "820 MB",
    tx: "96 MB",
  },
  {
    id: "ts-exit",
    name: "Tailscale exit node",
    kind: "Tailnet · laptop",
    flag: "TS",
    endpoint: "laptop.tailnet.example:41641",
    status: "offline",
    statusText: "Off",
  },
]

const lockIcon = <Lock />
const globeIcon = <Globe />

const EXITS: readonly RouteExit[] = [
  { id: "direct", label: "Direct", tone: "ok", icon: globeIcon },
  ...VPNS.map((v) => ({ id: v.id, label: v.name, tone: "primary" as const, icon: lockIcon })),
  { id: "block", label: "Block", tone: "danger", icon: <X /> },
]

const WHEN = {
  app: { icon: <AppIcon />, label: "App" },
  dev: { icon: <Smartphone />, label: "Device" },
  geo: { icon: <Globe />, label: "Destination country" },
  domain: { icon: <Link />, label: "Domain" },
  net: { icon: <Network />, label: "IP range" },
  time: { icon: <Clock />, label: "Time" },
} as const

type WhenKind = keyof typeof WHEN

function when(kind: WhenKind, value: string) {
  return { id: `${kind}:${value}`, label: WHEN[kind].label, value, icon: WHEN[kind].icon }
}

const RULES: readonly RoutingRule[] = [
  {
    id: "r1",
    enabled: true,
    conditions: [when("app", "Bankly")],
    exitId: "direct",
    note: "Banks flag VPN addresses",
    hits: "212 today",
  },
  { id: "r2", enabled: true, conditions: [when("net", "Local network")], exitId: "direct", hits: "5,840 today" },
  {
    id: "r3",
    enabled: true,
    conditions: [when("app", "Test Shop"), when("domain", "*.ads.example")],
    exitId: "block",
    note: "Both must match",
    hits: "96 today",
  },
  { id: "r4", enabled: true, conditions: [when("dev", "Tablet 11″")], exitId: "mullvad-nl", hits: "3,102 today" },
  {
    id: "r5",
    enabled: true,
    conditions: [when("geo", "United States")],
    exitId: "proton-us",
    note: "Where the request goes",
    hits: "1,377 today",
  },
  {
    id: "r6",
    enabled: true,
    conditions: [when("domain", "*.streambox.example")],
    exitId: "proton-us",
    hits: "640 today",
  },
  {
    id: "r7",
    enabled: false,
    conditions: [when("dev", "Daily"), when("time", "22:00–07:00")],
    exitId: "wg-home",
    hits: "Off",
  },
]

const SHARE = [
  { id: "direct", label: "Direct", value: 58, tone: "bg-ok" },
  { id: "mullvad", label: "Mullvad · Amsterdam", value: 24, tone: "bg-primary" },
  { id: "proton", label: "Proton VPN · New York", value: 13, tone: "bg-agent" },
  { id: "blocked", label: "Blocked", value: 5, tone: "bg-danger" },
] as const

const RECENT_BLOCKED = [
  { domain: "ads.example.net", app: "Greenleaf Market", device: "Phone 6.1″", time: "14:21" },
  { domain: "telemetry.example.org", app: "StreamBox", device: "Tablet 11″", time: "14:20" },
  { domain: "pixel.example.com", app: "Newsly", device: "Daily", time: "14:18" },
] as const

const DNS_TREND = [310, 280, 260, 300, 420, 610, 880, 940, 870, 760, 690, 720]

const TOP_DOMAINS: readonly DnsDomainCount[] = [
  { domain: "api.greenleaf.example", count: 1840 },
  { domain: "ads.example.net", count: 1210, blocked: true },
  { domain: "cdn.streambox.example", count: 960 },
  { domain: "telemetry.example.org", count: 610, blocked: true },
  { domain: "mail.example.com", count: 320 },
  { domain: "time.example.net", count: 288 },
  { domain: "push.example.com", count: 240 },
  { domain: "pixel.example.com", count: 112, blocked: true },
]

const TEST_APPS = ["StreamBox", "Bankly", "Test Shop", "Chatterly"] as const

const box = "min-w-0 rounded-lg border border-border bg-surface"
const heading = "px-1 text-2xs font-semibold text-muted-foreground"

function RouteExitTag({ id }: { id: string }) {
  const exit = findExit(EXITS, id)
  return <ExitTag label={exit.label} tone={exit.tone} icon={exit.icon} />
}

function resolverAddress(r: Resolver): ReactNode {
  return (
    <span className="font-mono" title={r.addr}>
      {r.addr}
    </span>
  )
}

function resolverTags(r: Resolver): ReactNode {
  if (r.tags.length === 0) return <span className="text-muted-foreground">No filtering</span>
  return r.tags.map(([text, tone]) => (
    <Tag key={text} tone={tone}>
      {text}
    </Tag>
  ))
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
  const [page, setPage] = useState(1)
  const current = RESOLVERS.find((r) => r.id === resolver)
  const resolverName = current?.name ?? resolver
  const resolverAddr = current?.id === "default" || current?.id === "custom" ? undefined : current?.addr
  return (
    <>
      <DnsStats
        title="DNS today"
        total={12408}
        blocked={1932}
        averageMs={18}
        trend={DNS_TREND}
        resolverName={resolverName}
        resolverAddress={resolverAddr}
        domains={TOP_DOMAINS}
        page={page}
        pageSize={5}
        onPageChange={setPage}
      />
      <section className="grid min-w-0 gap-1.5">
        <h2 className={heading}>Resolver</h2>
        <RadioGroup variant="card" aria-label="DNS resolver" value={resolver} onValueChange={onResolver}>
          {RESOLVERS.map((r) => (
            <RadioGroupItem
              key={r.id}
              value={r.id}
              label={r.name}
              description={resolverAddress(r)}
              meta={resolverTags(r)}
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
          <SettingsAction hint="IP address, or https:// for DNS over HTTPS">
            <Button size="sm" onClick={fn()}>
              <Plus aria-hidden />
              Add a server
            </Button>
          </SettingsAction>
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
        <SettingsRow icon={shieldIcon} iconTone="agent" label="Ads and trackers" description="Updated today 04:00">
          <Switch aria-label="Ads and trackers" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow
          icon={malwareIcon}
          iconTone="danger"
          label="Malware and phishing"
          description="Updated today 04:00"
        >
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
            <SettingsSelect
              label={`${d.name} DNS`}
              defaultValue={d.id === "tablet" ? "Swift DNS" : "Same as above"}
              options={["Same as above", ...RESOLVERS.slice(1).map((r) => r.name)]}
              onValueChange={fn()}
            />
          </SettingsRow>
        ))}
      </SettingsGroup>
      <SettingsGroup title="Recent blocked" action={fullLogAction}>
        {RECENT_BLOCKED.map((q) => (
          <SettingsRow
            key={q.domain}
            icon={blockedIcon}
            iconTone="danger"
            label={q.domain}
            description={blockedDetail(q)}
          >
            <Button size="sm" variant="flat" onClick={fn()}>
              Allow
            </Button>
          </SettingsRow>
        ))}
      </SettingsGroup>
    </>
  )
}

const gaugeIcon = <Gauge aria-hidden />
const codeIcon = <Code aria-hidden />

function routesOf(vpn: Vpn, rules: readonly RoutingRule[]): string[] {
  return rules
    .filter((r) => r.enabled && r.exitId === vpn.id)
    .flatMap((r) => r.conditions.filter((c) => c.label === "App" || c.label === "Device").map((c) => c.value))
}

const ADD_CONNECTION = [
  { id: "conf", icon: <FileText />, title: "WireGuard config", description: "Import a .conf file" },
  { id: "qr", icon: <QrCode />, title: "Scan a QR code", description: "From your VPN provider's page" },
  { id: "ovpn", icon: <FileText />, title: "OpenVPN profile", description: "Import an .ovpn file" },
  {
    id: "service",
    icon: <User />,
    title: "Sign in to a service",
    description: "Mullvad, Proton VPN and others pick servers for you",
  },
  { id: "tailscale", icon: <Plug />, title: "Tailscale exit node", description: "Use a machine on your tailnet" },
]

function VpnView({ rules }: { rules: readonly RoutingRule[] }) {
  const [statuses, setStatuses] = useState<Record<string, VpnStatus>>(() =>
    Object.fromEntries(VPNS.map((v) => [v.id, v.status])),
  )
  const setStatus = (id: string, status: VpnStatus) => setStatuses((s) => ({ ...s, [id]: status }))
  return (
    <>
      <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-3">
        {VPNS.map((v) => {
          const status = statuses[v.id] ?? v.status
          return (
            <VpnConnectionCard
              key={v.id}
              name={v.name}
              kind={v.kind}
              badge={v.flag}
              endpoint={v.endpoint}
              status={status}
              statusText={status === v.status ? v.statusText : status === "online" ? "Connected" : "Off"}
              handshake={status === "offline" ? undefined : v.handshake}
              received={v.rx}
              sent={v.tx}
              routes={routesOf(v, rules)}
              onConnect={() => setStatus(v.id, "online")}
              onDisconnect={() => setStatus(v.id, "offline")}
              onEdit={fn()}
              onRemove={fn()}
              menuItems={
                <>
                  <DropdownMenuItem onSelect={fn()}>
                    {gaugeIcon}
                    Speed test
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={fn()}>
                    {codeIcon}
                    Show config
                  </DropdownMenuItem>
                </>
              }
            />
          )
        })}
      </div>
      <VpnImportOptions title="Add a connection" options={ADD_CONNECTION} onImport={fn()} />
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
          <SettingsSelect
            label="Reconnect after"
            defaultValue="10 s"
            options={["5 s", "10 s", "30 s", "Never"]}
            onValueChange={fn()}
          />
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

function matchRule(rules: readonly RoutingRule[], device: string, app: string, address: string): number {
  const host = address.trim().toLowerCase()
  const matches = (c: RoutingRule["conditions"][number]) => {
    const kind = c.id.slice(0, c.id.indexOf(":"))
    if (kind === "app") return c.value === app
    if (kind === "dev") return c.value === device
    if (kind === "domain") return host.endsWith(c.value.replace("*", ""))
    if (kind === "geo") return host.endsWith(".us")
    if (kind === "net") return host.startsWith("10.") || host.startsWith("192.168.")
    return false
  }
  return rules.findIndex((r) => r.enabled && r.conditions.every(matches))
}

function RouteTest({ rules, defaultExit }: { rules: readonly RoutingRule[]; defaultExit: string }) {
  const [device, setDevice] = useState<string>("Tablet 11″")
  const [app, setApp] = useState<string>("StreamBox")
  const [address, setAddress] = useState("video.streambox.example")
  const [result, setResult] = useState<number | null>(null)
  const matched = result !== null && result >= 0 ? rules[result] : undefined
  return (
    <section className="grid min-w-0 gap-1.5">
      <h2 className={heading}>Test a request</h2>
      <div className={`${box} grid gap-2.5 p-3`}>
        <div className="flex min-w-0 flex-wrap items-end gap-2.5">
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
          <Field label="Address" className="min-w-0 flex-1 basis-50">
            <Input className="font-mono" value={address} onChange={(e) => setAddress(e.target.value)} />
          </Field>
          <Button size="sm" variant="primary" onClick={() => setResult(matchRule(rules, device, app, address))}>
            Test
          </Button>
        </div>
        <div aria-live="polite" className="flex min-w-0 flex-wrap items-center gap-2 text-body empty:hidden">
          {result === null ? null : (
            <>
              <span className="text-muted-foreground">Matches</span>
              <span className="font-semibold">{matched ? `rule ${result + 1}` : "Everything else"}</span>
              <ArrowRight aria-hidden className="size-3.5 text-muted-foreground rtl:rotate-180" />
              <RouteExitTag id={matched ? matched.exitId : defaultExit} />
            </>
          )}
        </div>
      </div>
    </section>
  )
}

function RouteView({
  rules,
  onRules,
  ruleErrors,
}: {
  rules: readonly RoutingRule[]
  onRules: (rules: readonly RoutingRule[]) => void
  ruleErrors?: Readonly<Record<string, string>>
}) {
  const [defaultExit, setDefaultExit] = useState("direct")
  return (
    <>
      <section aria-label="Where traffic went today" className={`${box} grid gap-2.5 p-3.5`}>
        <div className="flex min-w-0 items-baseline gap-2">
          <b className="min-w-0 flex-1 truncate text-sm font-semibold">Where traffic went today</b>
          <span className="shrink-0 text-sm text-muted-foreground tabular-nums">9.1 GB</span>
        </div>
        <div
          role="img"
          aria-label={SHARE.map((s) => `${s.label} ${s.value}%`).join(", ")}
          className="flex h-2.5 min-w-0 gap-0.5 overflow-hidden rounded-full bg-muted"
        >
          {SHARE.map((s) => (
            <span key={s.id} className={s.tone} style={{ width: `${s.value}%` }} />
          ))}
        </div>
        <ul className="flex min-w-0 flex-wrap gap-x-4 gap-y-1.5">
          {SHARE.map((s) => (
            <li key={s.id} className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
              <span aria-hidden className={`size-2 shrink-0 rounded-xs ${s.tone}`} />
              <span className="min-w-0 truncate">{s.label}</span>
              <b className="font-semibold text-foreground tabular-nums">{s.value}%</b>
            </li>
          ))}
        </ul>
      </section>
      <RoutingRuleEditor
        rules={rules}
        exits={EXITS}
        defaultExitId={defaultExit}
        onRulesChange={onRules}
        onDefaultExitChange={setDefaultExit}
        onAdd={fn()}
        onEdit={fn()}
        errors={ruleErrors}
      />
      <RouteTest rules={rules} defaultExit={defaultExit} />
    </>
  )
}

interface NetworkPageProps {
  initialTab: NetworkTab
  initialResolver: string
  initialRules: readonly RoutingRule[]
  ruleErrors?: Readonly<Record<string, string>>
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

function NetworkPage({ initialTab, initialResolver, initialRules, ruleErrors }: NetworkPageProps) {
  const [tab, setTab] = useState<NetworkTab>(initialTab)
  const [resolver, setResolver] = useState(initialResolver)
  const [rules, setRules] = useState<readonly RoutingRule[]>(initialRules)
  const resolverName = RESOLVERS.find((r) => r.id === resolver)?.name ?? resolver
  const connected = VPNS.filter((v) => v.status === "online").length
  return (
    <PageShell
      section="network"
      title="Internet"
      subtitle="DNS, VPN and how device traffic leaves"
      tabs={viewTabs(tab, setTab)}
      status={`DNS: ${resolverName} · ${connected} VPN connected · ${rules.filter((r) => r.enabled).length} rules`}
    >
      <div className="grid max-w-220 min-w-0 gap-4.5 px-5.5 pt-4 pb-8">
        {tab === "dns" ? <DnsView resolver={resolver} onResolver={setResolver} /> : null}
        {tab === "vpn" ? <VpnView rules={rules} /> : null}
        {tab === "route" ? <RouteView rules={rules} onRules={setRules} ruleErrors={ruleErrors} /> : null}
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

export const RoutingInvalid: Story = {
  args: {
    initialTab: "route",
    initialRules: RULES.map((r) => (r.id === "r7" ? Object.assign({}, r, { exitId: "removed-vpn" }) : r)),
    ruleErrors: { r7: "This VPN was removed. Pick another exit." },
  },
}
