import {
  ActorTag,
  AppIcon,
  BindingChips,
  Button,
  ChangeHistory,
  Chip,
  CodeBlock,
  CopyButton,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Empty,
  IconButton,
  Input,
  KeyValueList,
  KeyValueRow,
  OtpCode,
  RadioGroup,
  RadioGroupItem,
  SecretValue,
  Switch,
  Tag,
  Textarea,
  VaultKindIcon,
  VaultRow,
  WalletFace,
  vaultKindLabels,
  type ActorKind,
  type BindingItem,
  type ChangeHistoryItem,
  type ChangeKind,
  type VaultKind,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Bot,
  Copy,
  Fingerprint,
  History,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  Trash2,
  TriangleAlert,
  UserRound,
} from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Change = [ActorKind, string, string, string, ChangeKind]

interface Locker {
  app: string
  name: string
  detail: string
}

interface CardInfo {
  brand: string
  last: string
  holder: string
  exp: string
  cvc: string
  bill: string
  max: string
}

interface Entry {
  id: string
  kind: VaultKind
  name: string
  slug: string
  user?: string
  value: string
  sites: string[]
  apps: string[]
  devices: string[]
  note: string
  by: [ActorKind, string]
  at: string
  hist: Change[]
  fields?: [string, string, boolean?][]
  lockers?: Locker[]
  card?: CardInfo
}

const APPS: Record<string, string> = {
  G: "Greenleaf Market",
  P: "Parcelo",
  B: "Bankly",
  S: "Example Post",
}

const appIcons: Record<string, ReactNode> = Object.fromEntries(
  Object.entries(APPS).map(([key, name]) => [key, <AppIcon key={key} name={name} size="sm" />]),
)

const DEVICES: Record<string, string> = { pixel: "Pixel-ish 6.1″", daily: "Daily" }

const NOW = Date.UTC(2026, 11, 4, 14, 18, 12)
const ISSUED = NOW - 12_000

const ENTRIES: Entry[] = [
  {
    id: "v1",
    kind: "password",
    name: "Greenleaf login",
    slug: "greenleaf-login",
    user: "shopper@example.com",
    value: "correct-horse-battery",
    sites: ["shop.example.com"],
    apps: ["G"],
    devices: ["pixel", "daily"],
    note: "Test account for the promo skill.",
    by: ["agent", "Built-in agent"],
    at: "Today 13:02",
    hist: [
      ["agent", "Built-in agent", "Today 13:02", "Password changed after reset flow", "value"],
      ["skill", "greenleaf/login.ts", "Dec 1, 09:14", "Read for sign-in", "read"],
      ["you", "", "Nov 28, 18:40", "Created", "create"],
    ],
  },
  {
    id: "v2",
    kind: "otp",
    name: "Parcelo 2FA",
    slug: "parcelo-totp",
    user: "courier-fan",
    value: "JBSWY3DPEHPK3PXP",
    sites: ["track.example.net"],
    apps: ["P"],
    devices: ["daily"],
    note: "",
    by: ["you", ""],
    at: "Dec 2, 10:00",
    hist: [["you", "", "Dec 2, 10:00", "Created from QR", "create"]],
  },
  {
    id: "v3",
    kind: "passkey",
    name: "Example Corp SSO",
    slug: "examplecorp-passkey",
    user: "me@example.org",
    value: "credential id 9f3a…c21e",
    sites: ["sso.example.org"],
    apps: [],
    devices: ["pixel"],
    note: "Synced to the device's credential manager.",
    by: ["mcp", "Claude via MCP"],
    at: "Nov 30, 16:20",
    hist: [["mcp", "Claude via MCP", "Nov 30, 16:20", "Registered during sign-up", "create"]],
  },
  {
    id: "v4",
    kind: "key",
    name: "Weather API key",
    slug: "weather-api-key",
    value: "wx_test_4f8a2c9e1b7d",
    sites: ["api.example.com"],
    apps: [],
    devices: [],
    note: "Free tier, 1000 calls a day.",
    by: ["task", "Morning briefing"],
    at: "Yesterday 07:00",
    hist: [
      ["task", "Morning briefing", "Yesterday 07:00", "Read", "read"],
      ["you", "", "Nov 20, 12:00", "Created", "create"],
    ],
  },
  {
    id: "v5",
    kind: "variable",
    name: "Home address",
    slug: "home-address",
    value: "221B Example Street, Testville",
    sites: [],
    apps: ["P", "G"],
    devices: ["daily"],
    note: "Used to fill delivery forms.",
    by: ["you", ""],
    at: "Nov 18, 20:11",
    hist: [
      ["agent", "Built-in agent", "Dec 3, 11:30", "Read for checkout", "read"],
      ["you", "", "Nov 18, 20:11", "Value changed", "value"],
      ["you", "", "Nov 10, 08:00", "Created", "create"],
    ],
  },
  {
    id: "v6",
    kind: "variable",
    name: "Max grocery budget",
    slug: "grocery-budget-eur",
    value: "120",
    sites: [],
    apps: ["G"],
    devices: [],
    note: "",
    by: ["skill", "greenleaf/budget.ts"],
    at: "Dec 3, 19:45",
    hist: [["skill", "greenleaf/budget.ts", "Dec 3, 19:45", "Value changed from 100", "value"]],
  },
  {
    id: "v8",
    kind: "persona",
    name: "Alex at home",
    slug: "persona-home",
    value: "",
    sites: ["shop.example.com", "track.example.net"],
    apps: ["G", "P"],
    devices: ["pixel", "daily"],
    note: "Default for deliveries.",
    by: ["you", ""],
    at: "Dec 1, 18:22",
    fields: [
      ["Recipient", "Alex Example"],
      ["Phone", "+1 555 0134"],
      ["Email", "alex@example.com"],
      ["Address", "221B Example Street, apt 4"],
      ["Postal code", "10115"],
      ["City", "Testville"],
      ["Country", "Exampleland"],
      ["Door code", "4410", true],
      ["Courier note", "Ring twice, leave with the neighbour at 3"],
    ],
    lockers: [
      { app: "P", name: "Parcelo locker 14", detail: "180 m · open 24/7" },
      { app: "S", name: "Example Post, Market Square", detail: "450 m · until 20:00" },
      { app: "G", name: "Greenleaf pickup point", detail: "1.2 km · until 22:00" },
    ],
    hist: [
      ["agent", "Built-in agent", "Dec 3, 11:30", "Read for checkout at Greenleaf", "read"],
      ["agent", "Built-in agent", "Dec 2, 09:10", "Found 3 pickup points near the address", "value"],
      ["you", "", "Dec 1, 18:22", "Created", "create"],
    ],
  },
  {
    id: "v9",
    kind: "persona",
    name: "Alex at work",
    slug: "persona-work",
    value: "",
    sites: [],
    apps: ["P"],
    devices: ["daily"],
    note: "",
    by: ["you", ""],
    at: "Nov 29, 10:05",
    fields: [
      ["Recipient", "Alex Example, c/o Example Studio"],
      ["Phone", "+1 555 0135"],
      ["Address", "12 Sample Road, floor 3"],
      ["Postal code", "10117"],
      ["City", "Testville"],
      ["Country", "Exampleland"],
    ],
    lockers: [{ app: "P", name: "Parcelo locker 3", detail: "90 m · open 24/7" }],
    hist: [["you", "", "Nov 29, 10:05", "Created", "create"]],
  },
  {
    id: "v10",
    kind: "card",
    name: "Everyday debit",
    slug: "card-everyday",
    value: "4242424242424242",
    sites: ["shop.example.com"],
    apps: ["G"],
    devices: ["pixel"],
    note: "Test card number.",
    by: ["you", ""],
    at: "Dec 2, 21:40",
    card: { brand: "Debit", last: "4242", holder: "ALEX EXAMPLE", exp: "08/29", cvc: "123", bill: "v8", max: "€50" },
    hist: [
      ["agent", "Built-in agent", "Dec 3, 11:34", "Asked to pay €18.40 at Greenleaf · you approved", "read"],
      ["you", "", "Dec 2, 21:40", "Created", "create"],
    ],
  },
  {
    id: "v7",
    kind: "password",
    name: "Bankly — a label long enough to show how truncation behaves in the list",
    slug: "bankly-login",
    user: "user-29f1",
    value: "hunter2-example",
    sites: ["bank.example"],
    apps: ["B"],
    devices: ["daily"],
    note: "",
    by: ["you", ""],
    at: "Oct 2, 09:00",
    hist: [["you", "", "Oct 2, 09:00", "Created", "create"]],
  },
]

type Filter = "all" | VaultKind

const FILTERS: [Filter, string][] = [
  ["all", "All"],
  ["password", "Passwords"],
  ["otp", "OTP"],
  ["passkey", "Passkeys"],
  ["key", "Keys"],
  ["variable", "Variables"],
  ["persona", "Personas"],
  ["card", "Cards"],
]

const READERS: [string, string][] = [
  ["Skills", "Bound apps only"],
  ["Agents", "Ask me each time"],
  ["MCP clients", "Never"],
]

function snippet(entry: Entry): string {
  if (entry.kind === "persona")
    return `const to = await vault.persona("${entry.slug}")\nawait form.fill({ name: to.recipient, zip: to.postalCode })`
  if (entry.kind === "card") return `const card = await vault.card("${entry.slug}")`
  if (entry.kind === "otp") return `const code = await vault.otp("${entry.slug}")`
  return `const value = await vault.get("${entry.slug}")`
}

function bindings(entry: Entry): BindingItem[] {
  return [
    ...entry.sites.map((s): BindingItem => ({ id: `site-${s}`, kind: "site", label: s })),
    ...entry.apps.map((a): BindingItem => ({
      id: `app-${a}`,
      kind: "app",
      label: APPS[a] ?? a,
      icon: <AppIcon name={APPS[a] ?? a} size="sm" />,
    })),
    ...entry.devices.map((d): BindingItem => ({ id: `device-${d}`, kind: "device", label: DEVICES[d] ?? d })),
  ]
}

function history(entry: Entry): ChangeHistoryItem[] {
  return entry.hist.map(([actor, detail, time, summary, kind], index) => ({
    id: `${entry.id}-${index}`,
    actor,
    actorDetail: detail || undefined,
    time,
    summary,
    kind,
  }))
}

const findMoreButton = (
  <Button size="sm" variant="ghost" onClick={fn()}>
    <Bot aria-hidden />
    Find more
  </Button>
)

const bindButton = (
  <Button size="sm" variant="ghost" onClick={fn()}>
    <Plus aria-hidden />
    Bind
  </Button>
)

const newButton = (
  <Button variant="primary" onClick={fn()}>
    <Plus aria-hidden />
    New
  </Button>
)

const searchIcon = <Search aria-hidden />
const emptyIcon = <Search />

function EntryRow({ entry, selected, onSelect }: { entry: Entry; selected: boolean; onSelect: (id: string) => void }) {
  return (
    <div role="listitem" className="min-w-0">
      <VaultRow
        kind={entry.kind}
        name={entry.name}
        detail={entry.slug}
        selected={selected}
        by={entry.by[0]}
        byLabel={entry.by[1] || undefined}
        onClick={() => onSelect(entry.id)}
      />
    </div>
  )
}

function Group({ title, action, children }: { title?: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid min-w-0 gap-1.5">
      {title || action ? (
        <div className="mx-1 flex min-h-5 min-w-0 items-center gap-2">
          <h3 className="min-w-0 flex-1 truncate text-2xs font-semibold text-muted-foreground">{title}</h3>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return <KeyValueRow label={label} value={children} />
}

function Box({ children }: { children: ReactNode }) {
  return <div className="grid min-w-0 gap-2 rounded-lg border border-border bg-surface p-2.5">{children}</div>
}

function PlainValue({ label, value, mono = true }: { label: string; value: string; mono?: boolean }) {
  return (
    <span className="flex min-w-0 items-center justify-end gap-1.5">
      <span className={mono ? "min-w-0 truncate font-mono" : "min-w-0 truncate"} dir="auto" title={value}>
        {value}
      </span>
      <CopyButton copyLabel={`Copy ${label}`} onClick={fn()} />
    </span>
  )
}

function RiskBanner() {
  return (
    <div
      role="note"
      className="mx-4.5 mt-3.5 flex min-w-0 items-start gap-3 rounded-2xl bg-warn/8 px-3.5 py-3 inset-ring inset-ring-warn/20"
    >
      <span aria-hidden className="grid size-7.5 shrink-0 place-items-center rounded-lg bg-warn/16 text-warn">
        <TriangleAlert className="size-4" />
      </span>
      <div className="grid min-w-0 gap-0.5 pt-px text-xs">
        <b className="font-semibold">This is not a secure store</b>
        <p className="text-foreground/80 [overflow-wrap:anywhere]">
          Values are kept in plain form so agents and skills can use them. Never keep recovery phrases or passwords you
          reuse anywhere else; cards and personal data are at your own risk.
        </p>
      </div>
    </div>
  )
}

function FilterChips({ value, onChange }: { value: Filter; onChange: (f: Filter) => void }) {
  return (
    <div role="group" aria-label="Filter by type" className="flex min-w-0 flex-wrap gap-1.5 pt-1">
      {FILTERS.map(([key, label]) => (
        <Chip
          key={key}
          pressed={value === key}
          count={key === "all" ? ENTRIES.length : ENTRIES.filter((e) => e.kind === key).length}
          onClick={() => onChange(key)}
        >
          {label}
        </Chip>
      ))}
    </div>
  )
}

function ValueGroup({ entry }: { entry: Entry }) {
  const label = entry.kind === "otp" ? "Code" : entry.kind === "password" ? "Password" : "Value"
  return (
    <Group title="Value">
      <KeyValueList>
        {entry.user ? <KeyValueRow label="Username" value={entry.user} mono /> : null}
        <Row label={label}>
          {entry.kind === "otp" ? (
            <OtpCode code="537546" now={NOW} issuedAt={ISSUED} onCopy={fn()} />
          ) : entry.kind === "passkey" ? (
            <span className="flex min-w-0 items-center justify-end gap-1.5">
              <Tag>
                <Fingerprint aria-hidden />
                Passkey
              </Tag>
              <span className="min-w-0 truncate font-mono text-xs" title={entry.value}>
                {entry.value}
              </span>
            </span>
          ) : entry.kind === "variable" ? (
            <PlainValue label="value" value={entry.value} />
          ) : (
            <SecretValue
              label={label}
              value={entry.value}
              onCopy={fn()}
              maskLength={14}
              copyLabel="Copy value"
              align="end"
            />
          )}
        </Row>
      </KeyValueList>
    </Group>
  )
}

function PersonaGroups({ entry }: { entry: Entry }) {
  const [preferred, setPreferred] = useState("0")
  return (
    <>
      <Group title="Recipient">
        <KeyValueList>
          {(entry.fields ?? []).map(([label, value, secret]) => (
            <Row key={label} label={label}>
              {secret ? (
                <SecretValue
                  label={label}
                  value={value}
                  maskLength={4}
                  onCopy={fn()}
                  copyLabel={`Copy ${label}`}
                  align="end"
                />
              ) : (
                <PlainValue label={label} value={value} mono={false} />
              )}
            </Row>
          ))}
        </KeyValueList>
      </Group>
      <Group title="Pickup points nearby" action={findMoreButton}>
        <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-surface">
          <RadioGroup variant="row" value={preferred} onValueChange={setPreferred} aria-label="Preferred pickup point">
            {(entry.lockers ?? []).map((locker, index) => (
              <RadioGroupItem
                key={locker.name}
                value={String(index)}
                icon={appIcons[locker.app]}
                label={locker.name}
                description={preferred === String(index) ? `Preferred · ${locker.detail}` : locker.detail}
              />
            ))}
          </RadioGroup>
        </div>
      </Group>
    </>
  )
}

function CardGroups({ entry, card }: { entry: Entry; card: CardInfo }) {
  const [revealed, setRevealed] = useState(false)
  const bill = ENTRIES.find((e) => e.id === card.bill)
  const billing = useMemo(
    () =>
      bill ? (
        <Tag>
          <UserRound aria-hidden />
          {bill.name}
        </Tag>
      ) : (
        "—"
      ),
    [bill],
  )
  const grouped = entry.value.replace(/(.{4})/g, "$1 ").trim()
  return (
    <>
      <Group title="Card">
        <WalletFace
          name={entry.name}
          subtitle={card.brand}
          tone="primary"
          number={grouped}
          revealNumber={revealed}
          className="max-w-80"
          aria-label={`${card.brand} card ending ${card.last}`}
        >
          <span className="flex min-w-0 justify-between gap-3 font-mono">
            <span className="min-w-0 truncate">{card.holder}</span>
            <span className="tabular-nums">{card.exp}</span>
          </span>
        </WalletFace>
        <KeyValueList className="mt-1.5">
          <Row label="Number">
            <SecretValue
              label="Number"
              value={grouped}
              revealed={revealed}
              onRevealedChange={setRevealed}
              onCopy={fn()}
              copyLabel="Copy number"
              align="end"
            />
          </Row>
          <KeyValueRow label="Expires" value={card.exp} mono />
          <KeyValueRow label="CVC" value={revealed ? card.cvc : "•••"} mono />
          <KeyValueRow label="Billing" value={billing} />
        </KeyValueList>
      </Group>
      <Group title="When an agent wants to pay">
        <KeyValueList>
          <Row label="Ask me first">
            <Switch aria-label="Ask me first" defaultChecked />
          </Row>
          <KeyValueRow label="Limit per purchase" value={card.max} />
          <Row label="Only on bound sites and apps">
            <Switch aria-label="Only on bound sites and apps" defaultChecked />
          </Row>
        </KeyValueList>
      </Group>
    </>
  )
}

function Detail({ entry }: { entry: Entry }) {
  return (
    <div className="grid min-w-0 gap-3.5 px-4.5 py-4">
      <div className="flex min-w-0 items-center gap-3">
        <VaultKindIcon kind={entry.kind} size="lg" />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h2 className="text-xl leading-tight font-semibold tracking-tight [overflow-wrap:anywhere]" dir="auto">
            {entry.name}
          </h2>
          <div className="flex min-w-0 flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <span>{vaultKindLabels[entry.kind]}</span>
            <span aria-hidden>·</span>
            <span className="tabular-nums">edited {entry.at} by</span>
            <ActorTag actor={entry.by[0]} detail={entry.by[1] || undefined} />
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton label="More">
              <MoreHorizontal aria-hidden />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={fn()}>
              <Settings2 aria-hidden />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={fn()}>
              <Copy aria-hidden />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={fn()}>
              <History aria-hidden />
              Show usage
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem tone="danger" onSelect={fn()}>
              <Trash2 aria-hidden />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {entry.kind === "persona" ? (
        <PersonaGroups entry={entry} />
      ) : entry.card ? (
        <CardGroups entry={entry} card={entry.card} />
      ) : (
        <ValueGroup entry={entry} />
      )}
      <Group title="Use in scripts">
        <KeyValueList>
          <Row label="Slug">
            <span className="flex min-w-0 items-center justify-end gap-1">
              <code className="min-w-0 truncate font-mono text-xs" title={entry.slug}>
                {entry.slug}
              </code>
              <CopyButton copyLabel="Copy slug" onClick={fn()} />
            </span>
          </Row>
          <Row label="ID">
            <span className="font-mono text-xs text-muted-foreground">{`${entry.id}-8c41e2`}</span>
          </Row>
        </KeyValueList>
        <CodeBlock code={snippet(entry)} language="ts" label="Script snippet" onCopy={fn()} className="mt-1.5" />
      </Group>
      <Group title="Bound to">
        <Box>
          <BindingChips
            label="Bound to"
            items={bindings(entry)}
            empty="Not bound. Any skill can read it."
            action={bindButton}
          />
        </Box>
      </Group>
      <Group title="Comment">
        <Textarea aria-label="Comment" placeholder="What is this for?" defaultValue={entry.note} />
      </Group>
    </div>
  )
}

function HistoryPane({ entry }: { entry: Entry }) {
  return (
    <div className="grid min-w-0 content-start">
      <div className="sticky top-0 z-10 flex min-h-9.5 min-w-0 items-center gap-2 border-b border-border bg-background/88 px-3 py-1.5 backdrop-blur-sm">
        <h2 className="min-w-0 flex-1 truncate text-xs font-semibold">History</h2>
        <span className="text-2xs text-muted-foreground tabular-nums">{entry.hist.length} changes</span>
      </div>
      <div className="grid min-w-0 gap-3.5 px-4.5 py-4">
        <ChangeHistory items={history(entry)} />
        <Group title="Who may read it">
          <KeyValueList>
            {READERS.map(([label, value]) => (
              <Row key={label} label={label}>
                <span className="text-muted-foreground">{value}</span>
              </Row>
            ))}
          </KeyValueList>
        </Group>
      </div>
    </div>
  )
}

interface VaultPageProps {
  initialId?: string
  initialFilter?: Filter
  initialQuery?: string
}

function VaultPage({ initialId = "v1", initialFilter = "all", initialQuery = "" }: VaultPageProps) {
  const [selected, setSelected] = useState(initialId)
  const [filter, setFilter] = useState<Filter>(initialFilter)
  const [query, setQuery] = useState(initialQuery)
  const q = query.trim().toLowerCase()
  const listed = ENTRIES.filter(
    (e) => (filter === "all" || e.kind === filter) && (!q || `${e.name}${e.slug}`.toLowerCase().includes(q)),
  )
  const entry = ENTRIES.find((e) => e.id === selected) ?? ENTRIES[0]
  const passwords = ENTRIES.filter((e) => e.kind === "password").length
  const inspector = useMemo(() => (entry ? <HistoryPane key={entry.id} entry={entry} /> : undefined), [entry])
  return (
    <PageShell
      section="vault"
      subtitle="Passwords, cards, personas and variables · not encrypted"
      actions={newButton}
      status={`${ENTRIES.length} entries · ${passwords} passwords`}
      inspector={inspector}
      inspectorLabel="History"
    >
      <div className="flex h-full min-h-0 min-w-0">
        <div className="flex w-75 min-w-0 shrink-0 flex-col border-e border-border bg-background">
          <div className="grid min-w-0 gap-2 border-b border-border px-3 py-1.5">
            <Input
              variant="search"
              aria-label="Find"
              placeholder="Find by name or slug"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              start={searchIcon}
            />
            <FilterChips value={filter} onChange={setFilter} />
          </div>
          <div
            role="list"
            aria-label="Entries"
            className="grid min-h-0 min-w-0 flex-1 content-start gap-px overflow-y-auto p-1.5"
          >
            {listed.length ? (
              listed.map((e) => <EntryRow key={e.id} entry={e} selected={e.id === selected} onSelect={setSelected} />)
            ) : (
              <Empty icon={emptyIcon} title="Nothing found" description="Try another name or slug." />
            )}
          </div>
        </div>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          <RiskBanner />
          {entry ? <Detail key={entry.id} entry={entry} /> : null}
        </div>
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Stash",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <VaultPage /> }

export const Persona: Story = { render: () => <VaultPage initialId="v8" initialFilter="persona" /> }

export const Card: Story = { render: () => <VaultPage initialId="v10" /> }

export const OneTimeCode: Story = { render: () => <VaultPage initialId="v2" /> }

export const NothingFound: Story = { render: () => <VaultPage initialQuery="wifi" /> }
