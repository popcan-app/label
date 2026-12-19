import {
  AccessMatrix,
  Button,
  CallList,
  AppIcon,
  ContactCard,
  ContactList,
  IconButton,
  Input,
  SegmentedControl,
  SegmentedControlItem,
  SettingsGroup,
  SettingsRow,
  SettingsSelect,
  Switch,
  Tag,
  type CallDirection,
  type CallEntry,
  type ContactDevice,
  type ContactSummary,
  type AccessCapability,
  type AccessRow,
  type LevelOption,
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
            headingAs="h2"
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
      <SettingsGroup title="Screening" headingAs="h2">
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

const LEVELS: Record<Level, LevelOption<Level>> = {
  none: { value: "none", label: "None", tone: "neutral" },
  read: { value: "read", label: "Read", tone: "primary" },
  write: { value: "write", label: "Read and edit", tone: "agent" },
  ask: { value: "ask", label: "Ask first", tone: "warn" },
  yes: { value: "yes", label: "Allowed", tone: "ok" },
}

const dataLevels = [LEVELS.none, LEVELS.read, LEVELS.write]

const clientCaps: readonly AccessCapability<Level>[] = [
  { id: "contacts", label: "Contacts", levels: dataLevels },
  { id: "calls", label: "Call log", levels: dataLevels },
  { id: "place", label: "Place calls", levels: [LEVELS.none, LEVELS.ask, LEVELS.yes] },
]

const appCaps: readonly AccessCapability<Level>[] = [
  { id: "contacts", label: "Contacts", levels: dataLevels },
  { id: "calls", label: "Call log", levels: dataLevels },
  { id: "place", label: "Place calls", levels: [LEVELS.none, LEVELS.yes] },
]

const capIds = ["contacts", "calls", "place"] as const

const changeLevel = fn()

function levelsOf(levels: readonly [Level, Level, Level]): Record<string, Level> {
  return Object.fromEntries(capIds.map((id, index) => [id, levels[index] ?? "none"]))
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

const initialClientRows: readonly AccessRow<Level>[] = CLIENTS.map((c) => ({
  id: c.name,
  name: c.name,
  description: c.sub,
  icon: c.icon,
  levels: levelsOf(c.levels),
}))

const initialAppRows: readonly (AccessRow<Level> & { dev: DeviceId })[] = APP_ROWS.map((r) => ({
  id: `${r.app}-${r.dev}`,
  name: r.app,
  description: deviceName(r.dev),
  icon: appIcons.get(r.app),
  levels: levelsOf(r.levels),
  dev: r.dev,
}))

function setLevel<Row extends AccessRow<Level>>(rows: readonly Row[], rowId: string, capId: string, level: Level) {
  return rows.map((row) => (row.id === rowId ? { ...row, levels: { ...row.levels, [capId]: level } } : row))
}

function AccessTab() {
  const [device, setDevice] = useState<"all" | DeviceId>("all")
  const [clientRows, setClientRows] = useState(initialClientRows)
  const [allAppRows, setAppRows] = useState(initialAppRows)
  const appRows = allAppRows.filter((r) => device === "all" || r.dev === device)
  return (
    <div className="grid max-w-220 min-w-0 content-start gap-5 px-5.5 pt-4 pb-8">
      <p className="text-sm text-muted-foreground">
        Contacts and calls live on your devices. Here you choose who may read them, change them or call from them.
      </p>
      <section className="grid min-w-0 gap-1.5">
        <h2 className="px-1 text-label font-semibold text-muted-foreground">Agents and clients</h2>
        <AccessMatrix
          label="Agents and clients"
          capabilities={clientCaps}
          rows={clientRows}
          onLevelChange={(rowId, capId, level) => {
            changeLevel(rowId, capId, level)
            setClientRows((rows) => setLevel(rows, rowId, capId, level))
          }}
        />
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
        <AccessMatrix
          label="Apps on devices"
          capabilities={appCaps}
          rows={appRows}
          empty="No apps on this device use contacts"
          onLevelChange={(rowId, capId, level) => {
            changeLevel(rowId, capId, level)
            setAppRows((rows) => setLevel(rows, rowId, capId, level))
          }}
        />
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
      status="10 contacts on 3 devices · 8 calls this week"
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
