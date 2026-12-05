import { sampleDevices, type SampleDevice, type SampleDeviceId } from "@popcan/storybook-kit"
import {
  ActionTile,
  type AppColor,
  AppIcon,
  AppList,
  AppListGroup,
  AppListItem,
  Button,
  Chip,
  cn,
  Empty,
  ExitPicker,
  Input,
  PermissionsDelta,
  type RouteExit,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  type SelectTriggerProps,
  SettingsGroup,
  SettingsRow,
  Switch,
  Tag,
  tagVariants,
  TextButton,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Bell,
  BookUser,
  Box,
  CalendarDays,
  Camera,
  Database,
  FolderOpen,
  Globe,
  Lock,
  MapPin,
  MessageSquare,
  Mic,
  Phone,
  Play,
  Plus,
  Power,
  RefreshCw,
  Search,
  Smartphone,
  Square,
  Tablet,
  Trash2,
  Wifi,
  X,
  type LucideIcon,
} from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type DeviceId = SampleDeviceId
type Kind = "user" | "sys" | "run" | "all"
type Level = "allow" | "use" | "ask" | "deny"
type PermId =
  | "contacts"
  | "phone"
  | "sms"
  | "calendar"
  | "camera"
  | "mic"
  | "location"
  | "files"
  | "notifications"
  | "nearby"

type Device = SampleDevice

const devices = sampleDevices

const catalog: Record<string, { name: string; pkg: string; color: AppColor }> = {
  G: { name: "Greenleaf Market", pkg: "com.example.greenleaf", color: "green" },
  P: { name: "Parcelo", pkg: "net.example.parcelo", color: "amber" },
  C: { name: "Chatterly", pkg: "com.example.chatterly", color: "blue" },
  N: { name: "Notewise", pkg: "org.example.notewise", color: "yellow" },
  T: { name: "Test Shop", pkg: "com.example.testshop", color: "violet" },
  B: { name: "Bankly", pkg: "com.example.bankly", color: "teal" },
  K: { name: "Calendar", pkg: "android.calendar", color: "orange" },
  S: { name: "System", pkg: "android", color: "slate" },
  F: { name: "FitTrail", pkg: "com.example.fittrail", color: "pink" },
  X: { name: "StreamBox", pkg: "com.example.streambox", color: "red" },
  Y: { name: "CloudNotes", pkg: "org.example.cloudnotes", color: "sky" },
  R: { name: "RailGo", pkg: "com.example.railgo", color: "emerald" },
  M: { name: "CineMax", pkg: "com.example.cinemax", color: "purple" },
  O: { name: "Bookly", pkg: "com.example.bookly", color: "gold" },
  W: { name: "Newsly", pkg: "net.example.newsly", color: "charcoal" },
  V: { name: "CityMove", pkg: "com.example.citymove", color: "teal" },
  E: { name: "Bean & Co", pkg: "com.example.beanco", color: "brown" },
}

const installed: Record<DeviceId, string> = { phone: "GPCNBKFTYS", tablet: "NXMOWKS", daily: "CGNPBKRVES" }
const systemApps = new Set(["K", "S"])

const permissions: readonly { id: PermId; label: string; icon: LucideIcon }[] = [
  { id: "contacts", label: "Contacts", icon: BookUser },
  { id: "phone", label: "Phone", icon: Phone },
  { id: "sms", label: "SMS", icon: MessageSquare },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "camera", label: "Camera", icon: Camera },
  { id: "mic", label: "Microphone", icon: Mic },
  { id: "location", label: "Location", icon: MapPin },
  { id: "files", label: "Photos and files", icon: FolderOpen },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "nearby", label: "Nearby devices", icon: Wifi },
]

const levels: Record<Level, { label: string; tone: NonNullable<SelectTriggerProps["tone"]> }> = {
  allow: { label: "Allowed", tone: "ok" },
  use: { label: "While in use", tone: "primary" },
  ask: { label: "Ask every time", tone: "warn" },
  deny: { label: "Not allowed", tone: "neutral" },
}

const wants: Record<string, readonly PermId[]> = {
  G: ["location", "camera", "notifications"],
  P: ["location", "notifications", "camera"],
  C: ["contacts", "phone", "camera", "mic", "files", "notifications"],
  N: ["files", "notifications"],
  B: ["camera", "notifications", "location"],
  K: ["calendar", "contacts", "notifications"],
  F: ["location", "nearby", "notifications"],
  T: ["camera", "location", "files", "notifications"],
  Y: ["files", "notifications"],
  S: ["phone", "sms", "contacts", "location", "notifications"],
  X: ["notifications", "files"],
  M: ["location", "notifications"],
  O: ["files", "notifications"],
  W: ["notifications"],
  R: ["location", "notifications", "calendar"],
  V: ["location", "notifications"],
  E: ["location", "notifications"],
}

const levelIds: readonly Level[] = ["allow", "use", "ask", "deny"]

const openAppsData = fn()

function levelOf(value: string): Level {
  return levelIds.find((l) => l === value) ?? "deny"
}

const kindLabels: readonly (readonly [Kind, string])[] = [
  ["user", "Installed"],
  ["sys", "System"],
  ["run", "Running"],
  ["all", "All"],
]

interface App {
  id: string
  device: DeviceId
  key: string
  name: string
  pkg: string
  color: AppColor
  system: boolean
  version: string
  appMb: number
  dataMb: number
  cacheMb: number
  running: boolean
  update: boolean
  perms: Partial<Record<PermId, Level>>
}

const boxIcon = <Box />
const updateTag = <Tag tone="primary">Update</Tag>
const riskyPerms = new Set<PermId>(["contacts", "phone", "sms", "camera", "mic", "location"])

function updateDelta(used: readonly (typeof permissions)[number][], unused: readonly (typeof permissions)[number][]) {
  const toItem = (p: (typeof permissions)[number]) => ({ id: p.id, label: p.label, risky: riskyPerms.has(p.id) })
  return {
    added: unused.slice(0, 1).map(toItem),
    removed: used.length > 2 ? used.slice(-1).map(toItem) : [],
    unchanged: (used.length > 2 ? used.slice(0, -1) : used).map(toItem),
  }
}

const askedFor = <span className="text-xs text-muted-foreground">What the app asked for</span>
const searchIcon = <Search aria-hidden />
const playIcon = <Play aria-hidden />
const stopIcon = <Square aria-hidden />
const powerIcon = <Power aria-hidden />
const updateIcon = <RefreshCw aria-hidden />
const uninstallIcon = <Trash2 aria-hidden />
const installAction = (
  <Button variant="primary" onClick={fn()}>
    <Plus aria-hidden />
    Install
  </Button>
)

function seeded(seed: string) {
  let x = seed.split("").reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 233280, 7)
  return () => {
    x = (x * 9301 + 49297) % 233280
    return x / 233280
  }
}

function makeApp(device: DeviceId, key: string): App {
  const id = `${device}:${key}`
  const r = seeded(id)
  const info = catalog[key] ?? { name: key, pkg: key, color: "slate" }
  const perms: Partial<Record<PermId, Level>> = {}
  for (const p of wants[key] ?? []) {
    perms[p] = r() > 0.6 ? "allow" : r() > 0.4 ? "use" : r() > 0.3 ? "ask" : "deny"
  }
  return {
    id,
    device,
    key,
    name: info.name,
    pkg: info.pkg,
    color: info.color,
    system: systemApps.has(key),
    version: `${1 + Math.floor(r() * 9)}.${Math.floor(r() * 30)}.${Math.floor(r() * 9)}`,
    appMb: Math.round((8 + r() * 140) * 10) / 10,
    dataMb: Math.round(r() * 900),
    cacheMb: Math.round(r() * 260),
    running: r() > 0.55,
    update: r() > 0.8,
    perms,
  }
}

const allApps: readonly App[] = devices.flatMap((d) => installed[d.id].split("").map((k) => makeApp(d.id, k)))

function mb(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)} GB` : `${Math.round(n)} MB`
}

function deviceOf(id: DeviceId): Device {
  return devices.find((d) => d.id === id) ?? devices[0]!
}

const ROUTE_EXITS: readonly RouteExit[] = [
  { id: "direct", label: "Direct", tone: "ok", icon: <Globe aria-hidden /> },
  { id: "wg-home", label: "Home router", tone: "primary", icon: <Lock aria-hidden /> },
  { id: "mullvad-nl", label: "Mullvad · Amsterdam", tone: "primary", icon: <Lock aria-hidden /> },
  { id: "block", label: "Block", tone: "danger", icon: <X aria-hidden /> },
]

function DeviceIcon({ device }: { device: Device }) {
  return device.tablet ? <Tablet aria-hidden /> : <Smartphone aria-hidden />
}

const deviceIcons: Record<DeviceId, ReactNode> = {
  phone: <Smartphone aria-hidden />,
  tablet: <Tablet aria-hidden />,
  daily: <Smartphone aria-hidden />,
}

function matches(app: App, device: DeviceId | "all", kind: Kind, query: string): boolean {
  if (device !== "all" && app.device !== device) return false
  if (kind === "sys" && !app.system) return false
  if (kind === "run" && !app.running) return false
  if (kind === "user" && app.system) return false
  const q = query.trim().toLowerCase()
  return !q || `${app.name} ${app.pkg}`.toLowerCase().includes(q)
}

function Apps({
  apps,
  device,
  selected,
  onSelect,
}: {
  apps: readonly App[]
  device: DeviceId | "all"
  selected: string
  onSelect: (id: string) => void
}) {
  if (apps.length === 0) {
    return <Empty icon={boxIcon} title="No apps match" description="Try another name or filter." />
  }
  const groups = devices.filter((d) => device === "all" || d.id === device)
  return (
    <AppList label="Apps">
      {groups.map((d) => {
        const group = apps.filter((a) => a.device === d.id)
        if (group.length === 0) return null
        return (
          <AppListGroup key={d.id} label={d.name} icon={deviceIcons[d.id]} count={group.length}>
            {group.map((app) => (
              <AppListItem
                key={app.id}
                name={app.name}
                packageName={app.pkg}
                color={app.color}
                badges={app.update ? updateTag : undefined}
                running={app.running}
                size={mb(app.appMb + app.dataMb + app.cacheMb)}
                selected={app.id === selected}
                onClick={() => onSelect(app.id)}
              />
            ))}
          </AppListGroup>
        )
      })}
    </AppList>
  )
}

function StorageBar({ app }: { app: App }) {
  const total = app.appMb + app.dataMb + app.cacheMb
  const parts = [
    { label: "App", value: app.appMb, className: "bg-primary" },
    { label: "Data", value: app.dataMb, className: "bg-agent" },
    { label: "Cache", value: app.cacheMb, className: "bg-warn" },
  ]
  return (
    <div
      role="img"
      aria-label={`App ${mb(app.appMb)}, data ${mb(app.dataMb)}, cache ${mb(app.cacheMb)}`}
      className="flex h-2.5 w-full min-w-0 gap-0.5 overflow-hidden rounded-full bg-muted"
    >
      {parts.map((p) => (
        <span
          key={p.label}
          className={p.className}
          style={{ width: `${total > 0 ? ((p.value / total) * 100).toFixed(1) : 0}%` }}
        />
      ))}
    </div>
  )
}

function Swatch({ className }: { className: string }) {
  return <span aria-hidden className={`size-2 shrink-0 rounded-xs ${className}`} />
}

function PermissionRow({
  perm,
  level,
  onLevelChange,
}: {
  perm: (typeof permissions)[number]
  level: Level
  onLevelChange: (level: Level) => void
}) {
  const Icon = perm.icon
  const icon = useMemo(() => <Icon />, [Icon])
  return (
    <SettingsRow label={perm.label} icon={icon}>
      <Select value={level} onValueChange={(value) => onLevelChange(levelOf(value))}>
        <SelectTrigger
          variant="pill"
          tone={levels[level].tone}
          aria-label={`${perm.label}: ${levels[level].label}`}
          className="squircle"
        />
        <SelectContent align="end">
          {levelIds.map((l) => (
            <SelectItem key={l} value={l}>
              {levels[l].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </SettingsRow>
  )
}

function AppDetail({ app, onSelect }: { app: App; onSelect: (id: string) => void }) {
  const device = deviceOf(app.device)
  const [disabled, setDisabled] = useState(false)
  const [perms, setPerms] = useState(app.perms)
  const [agents, setAgents] = useState(!app.system)
  const [forward, setForward] = useState(perms.notifications !== "deny")
  const [battery, setBattery] = useState(app.running ? "opt" : "unres")
  const [background, setBackground] = useState(true)
  const [overlay, setOverlay] = useState(false)
  const [unknown, setUnknown] = useState(false)
  const verifiedLink = app.key === "G" ? "shop.example.com" : app.key === "P" ? "track.example.net" : undefined
  const [links, setLinks] = useState(verifiedLink !== undefined)
  const total = app.appMb + app.dataMb + app.cacheMb
  const storageTotal = useMemo(
    () => <span className="text-xs text-muted-foreground tabular-nums">{mb(total)} in all</span>,
    [total],
  )
  const used = permissions.filter((p) => perms[p.id] !== undefined)
  const unused = permissions.filter((p) => perms[p.id] === undefined)
  const delta = updateDelta(used, unused)
  const others = devices
    .filter((d) => d.id !== app.device)
    .toSorted((a, b) => Number(installed[b.id].includes(app.key)) - Number(installed[a.id].includes(app.key)))
  const stash = app.key === "P" ? 3 : app.key === "G" || app.key === "B" ? 2 : 0
  const [route, setRoute] = useState(app.device === "tablet" && app.key !== "B" ? "mullvad-nl" : "direct")
  return (
    <div className="grid max-w-170 min-w-0 gap-4.5 px-5.5 pt-4.5 pb-8">
      <header className="flex min-w-0 items-center gap-4">
        <AppIcon
          name={app.name}
          color={app.color}
          size="xl"
          className={disabled ? "opacity-60 grayscale" : undefined}
        />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h2
            className="min-w-0 truncate text-xl leading-tight font-semibold tracking-tight"
            dir="auto"
            title={app.name}
          >
            {app.name}
          </h2>
          <span className="min-w-0 truncate font-mono text-xs text-muted-foreground" title={app.pkg}>
            {app.pkg}
          </span>
          <div className="mt-1 flex min-w-0 flex-wrap gap-1">
            <Tag className="[&_svg]:size-3.5">
              <DeviceIcon device={device} />
              <span className="min-w-0 truncate">{device.name}</span>
            </Tag>
            <Tag mono>v{app.version}</Tag>
            {app.system ? <Tag>System app</Tag> : null}
            {disabled ? (
              <Tag tone="warn">Disabled</Tag>
            ) : app.running ? (
              <Tag tone="ok">Running</Tag>
            ) : (
              <Tag>Stopped</Tag>
            )}
          </div>
        </div>
      </header>

      <div className="flex min-w-0 flex-wrap gap-2">
        <ActionTile
          icon={playIcon}
          label="Open"
          disabledReason={disabled ? "Enable it first" : undefined}
          onClick={fn()}
        />
        <ActionTile
          icon={stopIcon}
          label="Force stop"
          disabledReason={app.running && !disabled ? undefined : "Not running"}
          onClick={fn()}
        />
        <ActionTile icon={powerIcon} label={disabled ? "Enable" : "Disable"} onClick={() => setDisabled(!disabled)} />
        {app.update ? <ActionTile icon={updateIcon} label="Update" onClick={fn()} /> : null}
        <ActionTile
          icon={uninstallIcon}
          label="Uninstall"
          tone="danger"
          disabledReason={app.system ? "System apps can only be disabled" : undefined}
          onClick={fn()}
        />
      </div>

      <SettingsGroup title="Storage" action={storageTotal}>
        <div className="grid min-w-0 gap-3 p-3.5">
          <StorageBar app={app} />
          <div className="grid min-w-0 gap-1.5 text-xs">
            <span className="grid min-h-7.5 min-w-0 grid-cols-[auto_3.25rem_minmax(0,1fr)] items-center gap-2">
              <Swatch className="bg-primary" />
              <span className="text-muted-foreground">App</span>
              <b className="font-semibold tabular-nums">{mb(app.appMb)}</b>
            </span>
            <span className="grid min-h-7.5 min-w-0 grid-cols-[auto_3.25rem_minmax(0,1fr)_auto] items-center gap-2">
              <Swatch className="bg-agent" />
              <span className="text-muted-foreground">Data</span>
              <b className="font-semibold tabular-nums">{mb(app.dataMb)}</b>
              <Button
                size="sm"
                variant="danger-ghost"
                disabled={app.dataMb === 0}
                title={app.dataMb === 0 ? "No data" : undefined}
                onClick={fn()}
              >
                Clear data
              </Button>
            </span>
            <span className="grid min-h-7.5 min-w-0 grid-cols-[auto_3.25rem_minmax(0,1fr)_auto] items-center gap-2">
              <Swatch className="bg-warn" />
              <span className="text-muted-foreground">Cache</span>
              <b className="font-semibold tabular-nums">{mb(app.cacheMb)}</b>
              <Button
                size="sm"
                disabled={app.cacheMb === 0}
                title={app.cacheMb === 0 ? "Cache is empty" : undefined}
                onClick={fn()}
              >
                Clear cache
              </Button>
            </span>
          </div>
          <p className="flex min-w-0 items-start gap-1.5 text-xs text-muted-foreground [&_svg]:mt-0.5 [&_svg]:size-3.5 [&_svg]:shrink-0">
            <Database aria-hidden />
            <span className="min-w-0">
              Its databases are in <TextButton onClick={openAppsData}>Apps data</TextButton>. Clearing data signs you
              out of the app.
            </span>
          </p>
        </div>
      </SettingsGroup>

      {app.update ? (
        <SettingsGroup title="The update changes permissions">
          <PermissionsDelta added={delta.added} removed={delta.removed} unchanged={delta.unchanged} className="p-3.5" />
        </SettingsGroup>
      ) : null}

      <SettingsGroup title="Android permissions" action={used.length > 0 ? askedFor : undefined}>
        {used.length === 0 ? <SettingsRow label="This app asked for no permissions" /> : null}
        {used.map((p) => (
          <PermissionRow
            key={p.id}
            perm={p}
            level={perms[p.id] ?? "deny"}
            onLevelChange={(level) => setPerms({ ...perms, [p.id]: level })}
          />
        ))}
        {unused.length > 0 ? (
          <div className="min-w-0 px-3 py-2 text-xs text-muted-foreground [overflow-wrap:anywhere]">
            Not asked for: {unused.map((p) => p.label).join(", ")}
          </div>
        ) : null}
      </SettingsGroup>

      <SettingsGroup title="Popcan extras">
        <SettingsRow label="Contacts it can see" description="Shown to the app instead of the whole book">
          <Select defaultValue={perms.contacts ? "favourites" : "none"} onValueChange={fn()}>
            <SelectTrigger aria-label="Contacts it can see" className="w-40" />
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="favourites">Favourites only</SelectItem>
              <SelectItem value="everyone">Everyone</SelectItem>
              <SelectItem value="pick">Pick contacts…</SelectItem>
            </SelectContent>
          </Select>
        </SettingsRow>
        <SettingsRow label="Stash entries" description="Passwords and personas bound to it">
          <span className="text-sm text-muted-foreground tabular-nums">{stash}</span>
          <Button size="sm" variant="flat" onClick={fn()}>
            Open Stash
          </Button>
        </SettingsRow>
        <SettingsRow label="Traffic goes">
          <ExitPicker label={`${app.name} traffic goes`} exits={ROUTE_EXITS} value={route} onValueChange={setRoute} />
          <Button size="sm" variant="flat" onClick={fn()}>
            Routing
          </Button>
        </SettingsRow>
        <SettingsRow label="Agents may use it" description="Open it, tap and read its screen">
          <Switch aria-label={`Agents may use ${app.name}`} checked={agents} onCheckedChange={setAgents} />
        </SettingsRow>
        <SettingsRow label="Forward its notifications" description="To Inbox">
          <Switch
            aria-label={`Forward notifications from ${app.name}`}
            checked={forward}
            onCheckedChange={setForward}
          />
        </SettingsRow>
      </SettingsGroup>

      <SettingsGroup title="Special access">
        <SettingsRow label="Battery">
          <SegmentedControl aria-label="Battery" value={battery} onValueChange={setBattery}>
            <SegmentedControlItem value="unres">Unrestricted</SegmentedControlItem>
            <SegmentedControlItem value="opt">Optimized</SegmentedControlItem>
            <SegmentedControlItem value="res">Restricted</SegmentedControlItem>
          </SegmentedControl>
        </SettingsRow>
        <SettingsRow label="Background data">
          <Switch aria-label="Background data" checked={background} onCheckedChange={setBackground} />
        </SettingsRow>
        <SettingsRow label="Display over other apps">
          <Switch aria-label="Display over other apps" checked={overlay} onCheckedChange={setOverlay} />
        </SettingsRow>
        <SettingsRow label="Install unknown apps">
          <Switch aria-label="Install unknown apps" checked={unknown} onCheckedChange={setUnknown} />
        </SettingsRow>
        <SettingsRow label="Open supported links" description={verifiedLink ?? "No verified links"}>
          <Switch aria-label="Open supported links" checked={links} onCheckedChange={setLinks} />
        </SettingsRow>
      </SettingsGroup>

      <section className="grid min-w-0 gap-1.5" aria-label="On other devices">
        <h3 className="min-w-0 truncate ps-1 text-2xs font-semibold text-muted-foreground">On other devices</h3>
        <div className="flex min-w-0 flex-wrap gap-1.5">
          {others.map((d) =>
            installed[d.id].includes(app.key) ? (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelect(`${d.id}:${app.key}`)}
                className={cn(tagVariants(), deviceChip)}
              >
                <DeviceIcon device={d} />
                <span className="min-w-0 truncate">{d.name}</span>
              </button>
            ) : (
              <button
                key={d.id}
                type="button"
                onClick={fn()}
                className={cn(tagVariants({ tone: "outline" }), deviceChip)}
              >
                <Plus aria-hidden />
                <span className="min-w-0 truncate">Install on {d.name}</span>
              </button>
            ),
          )}
        </div>
      </section>
    </div>
  )
}

const deviceChip = "squircle min-h-6 px-2 not-disabled:hover:text-foreground"

interface AppsPageProps {
  initialQuery?: string
  initialSelected?: string
  initialKind?: Kind
}

function AppsPage({ initialQuery = "", initialSelected = "phone:G", initialKind = "user" }: AppsPageProps) {
  const [device, setDevice] = useState<DeviceId | "all">("all")
  const [kind, setKind] = useState<Kind>(initialKind)
  const [query, setQuery] = useState(initialQuery)
  const [selected, setSelected] = useState(initialSelected)
  const visible = allApps.filter((a) => matches(a, device, kind, query))
  const current = allApps.find((a) => a.id === selected)
  const tabs = useMemo(() => {
    const pickDevice = (value: string) => {
      const next = value === "all" ? "all" : (devices.find((d) => d.id === value)?.id ?? "all")
      setDevice(next)
      if (next !== "all" && !selected.startsWith(`${next}:`)) {
        const first = allApps.find((a) => matches(a, next, kind, query))
        if (first) setSelected(first.id)
      }
    }
    return (
      <SegmentedControl aria-label="Phone" value={device} onValueChange={pickDevice}>
        <SegmentedControlItem value="all">All phones</SegmentedControlItem>
        {devices.map((d) => (
          <SegmentedControlItem key={d.id} value={d.id}>
            {d.short}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    )
  }, [device, selected, kind, query])
  return (
    <PageShell
      section="apps"
      title="Apps"
      subtitle="Installed on your phones"
      tabs={tabs}
      actions={installAction}
      status="27 apps on 3 devices · 5 updates"
    >
      <div className="grid size-full min-h-0 min-w-0 grid-cols-[minmax(16rem,20.625rem)_minmax(0,1fr)]">
        <div className="min-h-0 min-w-0 overflow-y-auto border-e border-border bg-background [scrollbar-width:thin]">
          <div className="sticky top-0 z-10 flex min-w-0 flex-wrap items-center gap-2 border-b border-border bg-background/88 px-3 py-1.5 backdrop-blur-sm">
            <Input
              type="search"
              variant="search"
              aria-label="Find an app"
              placeholder="Find by name or package"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              start={searchIcon}
              className="basis-full"
            />
            <div role="group" aria-label="Kind" className="flex min-w-0 flex-wrap gap-1.5 pt-1">
              {kindLabels.map(([k, label]) => (
                <Chip key={k} pressed={kind === k} onClick={() => setKind(k)}>
                  {label}
                </Chip>
              ))}
            </div>
          </div>
          <Apps apps={visible} device={device} selected={selected} onSelect={setSelected} />
        </div>
        <div className="min-h-0 min-w-0 overflow-y-auto [scrollbar-width:thin]">
          {current ? (
            <AppDetail key={current.id} app={current} onSelect={setSelected} />
          ) : (
            <Empty icon={boxIcon} title="No app selected" description="Pick an app from the list." />
          )}
        </div>
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Apps",
  component: AppsPage,
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta<typeof AppsPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const SystemApp: Story = {
  args: { initialSelected: "tablet:K", initialKind: "sys" },
}

export const NoMatches: Story = {
  args: { initialQuery: "zzz-no-such-app" },
}
