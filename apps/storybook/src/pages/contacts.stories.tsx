import {
  Button,
  CallList,
  AppIcon,
  ContactCard,
  ContactList,
  IconButton,
  Input,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SettingsGroup,
  SettingsRow,
  SettingsSelect,
  Switch,
  Tag,
  type CallDirection,
  type CallEntry,
  type ContactDevice,
  type ContactSummary,
  type SelectTriggerProps,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot, Code, Plug, Plus, Search, TriangleExclamationPoint } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Tab = "people" | "calls" | "access"
type DeviceId = "phone" | "tablet" | "daily"
type CallFilter = "all" | "missed" | "agent" | "blocked"
type Level = "none" | "read" | "write" | "ask" | "yes"

interface Person {
  id: string
  name: string
  org?: string
  fav?: boolean
  phones: { label: string; value: string }[]
  mails: string[]
  devs: DeviceId[]
  note?: string
  dup?: string
  agent?: boolean
}

interface Call {
  p?: string
  num?: string
  dir: CallDirection
  dev: DeviceId
  at: string
  dur?: number
  agent?: string
}

const DEVICES: { id: DeviceId; name: string; short: string; kind: "phone" | "tablet" }[] = [
  { id: "phone", name: "Phone 6.1″", short: "Phone", kind: "phone" },
  { id: "tablet", name: "Tablet 11″", short: "Tablet", kind: "tablet" },
  { id: "daily", name: "Daily", short: "Daily", kind: "phone" },
]

const PEOPLE: Person[] = [
  {
    id: "c1",
    name: "Mira Okafor",
    fav: true,
    phones: [{ label: "Mobile", value: "+1 555 0142" }],
    mails: ["mira@example.com"],
    devs: ["phone", "daily"],
    note: "Dinner club",
  },
  {
    id: "c2",
    name: "Jonas Berg",
    org: "Example Studio",
    fav: true,
    phones: [
      { label: "Mobile", value: "+44 7700 900123" },
      { label: "Work", value: "+44 20 7946 0018" },
    ],
    mails: ["jonas@example.org"],
    devs: ["phone", "tablet", "daily"],
  },
  {
    id: "c3",
    name: "Café Example",
    org: "Restaurant",
    phones: [{ label: "Main", value: "+1 555 0199" }],
    mails: [],
    devs: ["daily"],
  },
  {
    id: "c4",
    name: "Dr. Lena Hart",
    org: "Example Clinic",
    phones: [{ label: "Office", value: "+1 555 0110" }],
    mails: ["frontdesk@clinic.example"],
    devs: ["phone"],
  },
  {
    id: "c5",
    name: "Parcelo Courier",
    org: "Parcelo",
    phones: [{ label: "Hotline", value: "+1 555 0177" }],
    mails: [],
    devs: ["daily"],
    agent: true,
  },
  {
    id: "c6",
    name: "Sam Rivera",
    phones: [{ label: "Mobile", value: "+1 555 0163" }],
    mails: ["sam.rivera@example.net"],
    devs: ["phone", "daily"],
    dup: "c7",
  },
  { id: "c7", name: "Sam R.", phones: [{ label: "Mobile", value: "+1 555 0163" }], mails: [], devs: ["tablet"] },
  {
    id: "c8",
    name: "Yuki Tanaka",
    phones: [{ label: "Mobile", value: "+81 90 0000 0000" }],
    mails: ["yuki@example.jp"],
    devs: ["tablet"],
  },
  { id: "c9", name: "Ahmed Haddad", phones: [{ label: "Mobile", value: "+1 555 0128" }], mails: [], devs: ["phone"] },
  {
    id: "c10",
    name: "Example Bank Support",
    org: "Bankly",
    phones: [{ label: "Support", value: "+1 555 0100" }],
    mails: [],
    devs: ["phone", "daily"],
  },
]

const CALLS: Call[] = [
  {
    p: "c5",
    dir: "incoming",
    dev: "daily",
    at: "14:31",
    dur: 72,
    agent: "Screened by the built-in agent: courier will leave the parcel in locker 14.",
  },
  { p: "c1", dir: "missed", dev: "phone", at: "13:58" },
  { p: "c2", dir: "outgoing", dev: "phone", at: "11:20", dur: 1084 },
  { num: "+1 555 0188", dir: "blocked", dev: "daily", at: "10:02", agent: "Spam likely. Blocked by your rule." },
  {
    p: "c3",
    dir: "outgoing",
    dev: "daily",
    at: "Yesterday",
    dur: 48,
    agent: "Booked by Claude via MCP: table for 2 at 19:00.",
  },
  { p: "c4", dir: "incoming", dev: "phone", at: "Yesterday", dur: 210 },
  { p: "c8", dir: "missed", dev: "tablet", at: "Mon" },
  { p: "c9", dir: "incoming", dev: "phone", at: "Mon", dur: 401 },
]

const searchIcon = <Search aria-hidden />

function personOf(id: string | undefined): Person | undefined {
  return id ? PEOPLE.find((p) => p.id === id) : undefined
}

function deviceName(id: DeviceId): string {
  return DEVICES.find((d) => d.id === id)?.name ?? id
}

const dupNotices = new Map<string, ReactNode>(
  PEOPLE.filter((p) => p.dup).map((p) => {
    const other = personOf(p.dup)
    return [
      p.id,
      <div key={p.id} className="flex min-w-0 items-center gap-2 rounded-lg bg-warn-soft px-2.5 py-2 text-xs text-warn">
        <TriangleExclamationPoint aria-hidden className="size-3.5 shrink-0" />
        <span className="min-w-0 flex-1 truncate">
          Looks like <b>{other?.name}</b> on {other ? deviceName(other.devs[0] ?? "phone") : ""}
        </span>
        <Button size="sm" onClick={fn()}>
          Merge
        </Button>
      </div>,
    ]
  }),
)

function toEntry(c: Call, index: number): CallEntry {
  const p = personOf(c.p)
  return {
    id: `call-${index}`,
    name: p?.name ?? "",
    number: p ? undefined : c.num,
    seed: p?.id,
    direction: c.dir,
    time: c.at,
    durationSeconds: c.dur,
    device: deviceName(c.dev),
    note: c.agent,
  }
}

const ENTRIES = CALLS.map(toEntry)

function devicesOf(p: Person): ContactDevice[] {
  return DEVICES.map((d) => ({ id: d.id, name: d.name, kind: d.kind, synced: p.devs.includes(d.id) }))
}

function PeopleTab({ initialPerson }: { initialPerson: string }) {
  const [selected, setSelected] = useState(initialPerson)
  const [query, setQuery] = useState("")
  const q = query.trim().toLowerCase()
  const contacts: ContactSummary[] = PEOPLE.filter(
    (p) => !q || `${p.name} ${p.org ?? ""} ${p.phones.map((x) => x.value).join(" ")}`.toLowerCase().includes(q),
  ).map((p) => ({
    id: p.id,
    name: p.name,
    detail: p.org ?? p.phones[0]?.value,
    favorite: p.fav,
    badge: p.dup ? (
      <Tag size="sm" tone="warn">
        Duplicate?
      </Tag>
    ) : undefined,
  }))
  const person = personOf(selected)
  const calls = ENTRIES.filter((_, i) => CALLS[i]?.p === selected)
  return (
    <div className="grid h-full min-h-0 grid-cols-[19rem_minmax(0,1fr)]">
      <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] border-e border-border bg-background">
        <div className="flex min-h-9.5 min-w-0 items-center gap-2 border-b border-border px-3 py-1.5">
          <Input
            variant="search"
            aria-label="Search contacts"
            placeholder={`Search ${PEOPLE.length} contacts`}
            start={searchIcon}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1"
          />
          <IconButton label="New contact" onClick={fn()}>
            <Plus aria-hidden />
          </IconButton>
        </div>
        <div className="min-h-0 overflow-y-auto">
          <ContactList
            label="Contacts"
            contacts={contacts}
            selectedId={selected}
            onSelect={setSelected}
            locale="en"
            emptyTitle="No contacts match"
            emptyDescription="Try a name, a company or a number."
          />
        </div>
      </div>
      <div className="min-h-0 overflow-y-auto">
        {person && (
          <div className="mx-auto grid w-full max-w-140 min-w-0 content-start pb-8">
            <ContactCard
              className="pb-0"
              name={person.name}
              seed={person.id}
              organization={person.org}
              phones={person.phones}
              emails={person.mails.map((value) => ({ value }))}
              devices={devicesOf(person)}
              note={person.note}
              agentNote={
                person.agent ? "Agents may answer calls from this contact and leave you a summary in Inbox." : undefined
              }
              notice={dupNotices.get(person.id)}
              onCall={fn()}
              onMessage={fn()}
              onEmail={fn()}
              onEdit={fn()}
              onCopyValue={fn()}
              onAddToDevice={fn()}
            />
            <section className="mt-4.5 grid min-w-0 gap-1.5 px-5.5">
              <h2 className="px-1 text-label font-semibold text-muted-foreground">Recent calls</h2>
              {calls.length ? (
                <div className="overflow-hidden rounded-lg border border-border bg-surface">
                  <CallList label={`Recent calls with ${person.name}`} calls={calls} />
                </div>
              ) : (
                <p className="px-1 text-xs text-muted-foreground">No calls yet.</p>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}

function CallsTab() {
  const [filter, setFilter] = useState<CallFilter>("all")
  const shown = ENTRIES.filter((_, i) => {
    const c = CALLS[i]
    if (!c) return false
    if (filter === "all") return true
    if (filter === "agent") return Boolean(c.agent)
    return c.dir === filter
  })
  return (
    <div className="grid max-w-220 min-w-0 content-start gap-5 px-5.5 pt-4 pb-8">
      <div className="-mb-2.5 flex min-w-0 flex-wrap items-center gap-2.5">
        <SegmentedControl aria-label="Filter calls" value={filter} onValueChange={(v) => setFilter(v as CallFilter)}>
          <SegmentedControlItem value="all">All</SegmentedControlItem>
          <SegmentedControlItem value="missed">Missed</SegmentedControlItem>
          <SegmentedControlItem value="agent">Handled by agents</SegmentedControlItem>
          <SegmentedControlItem value="blocked">Blocked</SegmentedControlItem>
        </SegmentedControl>
        <span className="ms-auto text-xs text-muted-foreground tabular-nums">
          {CALLS.filter((c) => c.dir === "missed").length} missed today
        </span>
      </div>
      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        <CallList
          label="Calls"
          calls={shown}
          onSelect={fn()}
          emptyTitle="No calls"
          emptyDescription="Nothing matches this filter."
        />
      </div>
      <SettingsGroup title="Screening">
        <SettingsRow
          label="Let agents answer unknown numbers"
          description="They ask who is calling and leave a summary in Inbox"
        >
          <Switch aria-label="Let agents answer unknown numbers" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow label="Block likely spam">
          <Switch aria-label="Block likely spam" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow label="Agents may place calls" description="Each call asks you first">
          <SettingsSelect
            label="Agents may place calls"
            defaultValue="Ask every time"
            options={["Never", "Ask every time", "Saved contacts only"]}
            onValueChange={fn()}
          />
        </SettingsRow>
      </SettingsGroup>
    </div>
  )
}

const CAPS = ["Contacts", "Call log", "Place calls"] as const
const LEVELS: Record<Level, string> = {
  none: "None",
  read: "Read",
  write: "Read and edit",
  ask: "Ask first",
  yes: "Allowed",
}

const levelTone: Record<Level, NonNullable<SelectTriggerProps["tone"]>> = {
  none: "neutral",
  read: "primary",
  write: "agent",
  ask: "warn",
  yes: "ok",
}

const iconChip = (tone: string, icon: ReactNode) => (
  <span aria-hidden className={`squircle grid size-7.5 place-items-center rounded-lg [&_svg]:size-3.5 ${tone}`}>
    {icon}
  </span>
)

const CLIENTS: { name: string; sub: string; icon: ReactNode; levels: [Level, Level, Level] }[] = [
  {
    name: "Built-in agent",
    sub: "Names and numbers only, no notes",
    icon: iconChip("bg-agent-soft text-agent", <Bot />),
    levels: ["read", "read", "ask"],
  },
  {
    name: "Claude via MCP",
    sub: "Token: Claude Desktop",
    icon: iconChip("bg-primary-soft text-primary", <Plug />),
    levels: ["read", "none", "ask"],
  },
  {
    name: "Code editor",
    sub: "Token: Code editor",
    icon: iconChip("bg-primary-soft text-primary", <Plug />),
    levels: ["none", "none", "none"],
  },
  {
    name: "Skills and tasks",
    sub: "Only skills bound to an app",
    icon: iconChip("bg-muted text-muted-foreground", <Code />),
    levels: ["read", "none", "none"],
  },
]

const APP_ROWS: { app: string; dev: DeviceId; levels: [Level, Level, Level] }[] = [
  { app: "Chatterly", dev: "phone", levels: ["write", "read", "yes"] },
  { app: "Chatterly", dev: "daily", levels: ["write", "read", "yes"] },
  { app: "Chatterly", dev: "tablet", levels: ["read", "none", "none"] },
  { app: "Greenleaf Market", dev: "phone", levels: ["none", "none", "none"] },
  { app: "Greenleaf Market", dev: "daily", levels: ["none", "none", "none"] },
  { app: "Parcelo", dev: "daily", levels: ["read", "none", "yes"] },
  { app: "Bankly", dev: "phone", levels: ["none", "none", "yes"] },
  { app: "Bankly", dev: "daily", levels: ["none", "none", "yes"] },
  { app: "Test Shop", dev: "phone", levels: ["read", "read", "none"] },
  { app: "RailGo", dev: "daily", levels: ["none", "none", "none"] },
]

const appIcons = new Map<string, ReactNode>(
  [...new Set(APP_ROWS.map((r) => r.app))].map((app) => [app, <AppIcon key={app} name={app} />]),
)

function LevelPick({ label, value, options }: { label: string; value: Level; options: readonly Level[] }) {
  const [level, setLevel] = useState(value)
  return (
    <Select
      value={level}
      onValueChange={(v) => {
        setLevel(v as Level)
        changeLevel(v)
      }}
    >
      <SelectTrigger
        variant="pill"
        tone={levelTone[level]}
        aria-label={`${label}: ${LEVELS[level]}`}
        className="w-full max-w-35"
      />
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {LEVELS[o]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const changeLevel = fn()

const dataLevels: readonly Level[] = ["none", "read", "write"]
const clientCallLevels: readonly Level[] = ["none", "ask", "yes"]
const appCallLevels: readonly Level[] = ["none", "yes"]

function AccessMatrix({
  label,
  rows,
  callLevels,
}: {
  label: string
  rows: readonly { key: string; name: string; sub: string; icon: ReactNode; levels: readonly Level[] }[]
  callLevels: readonly Level[]
}) {
  return (
    <div
      role="table"
      aria-label={label}
      className="grid min-w-0 divide-y divide-border overflow-x-auto rounded-lg border border-border bg-surface"
    >
      <div
        role="row"
        className="grid min-h-8 min-w-0 grid-cols-[minmax(11rem,1fr)_repeat(3,minmax(7.25rem,8.75rem))] items-center gap-2 px-3 py-1.5 text-2xs font-semibold text-muted-foreground"
      >
        <span role="columnheader" className="min-w-0 truncate">
          Who
        </span>
        {CAPS.map((c) => (
          <span key={c} role="columnheader" className="min-w-0 truncate">
            {c}
          </span>
        ))}
      </div>
      {rows.map((r) => (
        <div
          key={r.key}
          role="row"
          className="grid min-h-12.5 min-w-0 grid-cols-[minmax(11rem,1fr)_repeat(3,minmax(7.25rem,8.75rem))] items-center gap-2 px-3 py-1.5"
        >
          <div role="rowheader" className="flex min-w-0 items-center gap-2.5">
            <span aria-hidden className="shrink-0">
              {r.icon}
            </span>
            <span className="grid min-w-0 leading-snug">
              <span className="min-w-0 truncate text-sm font-medium" title={r.name}>
                {r.name}
              </span>
              <span className="min-w-0 truncate text-2xs text-muted-foreground" title={r.sub}>
                {r.sub}
              </span>
            </span>
          </div>
          {CAPS.map((c, i) => (
            <div key={c} role="cell" className="min-w-0">
              <LevelPick
                label={`${r.name} ${r.sub ? `· ${r.sub} ` : ""}${c}`}
                value={r.levels[i] ?? "none"}
                options={i === 2 ? callLevels : dataLevels}
              />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

const clientRows = CLIENTS.map((c) => ({ key: c.name, name: c.name, sub: c.sub, icon: c.icon, levels: c.levels }))

function AccessTab() {
  const [device, setDevice] = useState<"all" | DeviceId>("all")
  const appRows = APP_ROWS.filter((r) => device === "all" || r.dev === device).map((r) => ({
    key: `${r.app}-${r.dev}`,
    name: r.app,
    sub: deviceName(r.dev),
    icon: appIcons.get(r.app),
    levels: r.levels,
  }))
  return (
    <div className="grid max-w-220 min-w-0 content-start gap-5 px-5.5 pt-4 pb-8">
      <p className="text-sm text-muted-foreground">
        Contacts and calls live on your devices. Here you choose who may read them, change them or call from them.
      </p>
      <section className="grid min-w-0 gap-1.5">
        <h2 className="px-1 text-label font-semibold text-muted-foreground">Agents and clients</h2>
        <AccessMatrix label="Agents and clients" rows={clientRows} callLevels={clientCallLevels} />
      </section>
      <section className="grid min-w-0 gap-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2 ps-1">
          <h2 className="min-w-0 flex-1 truncate text-label font-semibold text-muted-foreground">Apps on devices</h2>
          <SegmentedControl aria-label="Device" value={device} onValueChange={(v) => setDevice(v as "all" | DeviceId)}>
            <SegmentedControlItem value="all">All devices</SegmentedControlItem>
            {DEVICES.map((d) => (
              <SegmentedControlItem key={d.id} value={d.id}>
                {d.short}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
        <AccessMatrix label="Apps on devices" rows={appRows} callLevels={appCallLevels} />
      </section>
      <SettingsGroup title="Sync">
        {DEVICES.map((d) => (
          <SettingsRow
            key={d.id}
            label={d.name}
            description={d.id === "tablet" ? "Keeps its own contacts" : "Shares the contact book"}
          >
            <Switch
              aria-label={`Sync contacts on ${d.name}`}
              defaultChecked={d.id !== "tablet"}
              onCheckedChange={fn()}
            />
          </SettingsRow>
        ))}
        <SettingsRow label="When the same person differs">
          <SettingsSelect
            label="Conflict rule"
            defaultValue="Ask me"
            options={["Ask me", "Newest edit wins", "Phone 6.1″ wins"]}
            onValueChange={fn()}
          />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Log">
        <SettingsRow label="Every read is recorded" description="Who read which contact, when, and why">
          <Button size="sm" onClick={fn()}>
            Open audit log
          </Button>
        </SettingsRow>
      </SettingsGroup>
    </div>
  )
}

function ContactsPage({ initialTab = "people", initialPerson = "c1" }: { initialTab?: Tab; initialPerson?: string }) {
  const [tab, setTab] = useState<Tab>(initialTab)
  const tabs = useMemo(
    () => (
      <SegmentedControl aria-label="Contacts view" value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <SegmentedControlItem value="people">Contacts</SegmentedControlItem>
        <SegmentedControlItem value="calls">Calls</SegmentedControlItem>
        <SegmentedControlItem value="access">Access</SegmentedControlItem>
      </SegmentedControl>
    ),
    [tab],
  )
  return (
    <PageShell
      section="contacts"
      title="Contacts and calls"
      subtitle="All your devices in one book"
      tabs={tabs}
      status={`${PEOPLE.length} contacts on ${DEVICES.length} devices · ${CALLS.length} calls this week`}
    >
      {tab === "people" ? <PeopleTab initialPerson={initialPerson} /> : tab === "calls" ? <CallsTab /> : <AccessTab />}
    </PageShell>
  )
}

const meta = {
  title: "Pages/Contacts and calls",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <ContactsPage /> }

export const Duplicate: Story = { render: () => <ContactsPage initialPerson="c6" /> }

export const AgentAnswers: Story = { render: () => <ContactsPage initialPerson="c5" /> }

export const Calls: Story = { render: () => <ContactsPage initialTab="calls" /> }

export const Access: Story = { render: () => <ContactsPage initialTab="access" /> }
