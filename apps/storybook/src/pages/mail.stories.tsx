import {
  AppIcon,
  Button,
  Callout,
  Chip,
  CopyButton,
  DropdownMenuItem,
  DropdownMenuSeparator,
  Empty,
  IconButton,
  Input,
  KpiTile,
  MailAccountDot,
  MailComposer,
  MailFolderList,
  MessageList,
  MessageView,
  MoreMenu,
  SegmentedControl,
  SegmentedControlItem,
  SettingsGroup,
  SettingsRow,
  SettingsSelect,
  StatusDot,
  Switch,
  Tag,
  cn,
  type MailAccent,
  type MailFolderGroup,
  type MailFolderTone,
  type MailMessageSummary,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Archive,
  Bot,
  Forward,
  Globe,
  KeyRound,
  Package,
  Plus,
  Receipt,
  Reply,
  Search,
  Server,
  Shield,
  Sparkles,
  Trash,
  TriangleExclamationPoint,
} from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { AgentNote } from "./comms-bits"
import { PageShell } from "./page-shell"

type Tab = "mail" | "aliases" | "accounts"
type LabelId = "code" | "receipt" | "ship" | "alias"

interface Account {
  id: string
  name: string
  addr: string
  kind: string
  ok: boolean
  unread: number
  accent: MailAccent
  err?: string
}

interface Message {
  id: string
  acc: string
  from: string
  fa: string
  to: string
  subj: string
  snip: string
  at: string
  unread: boolean
  labels: LabelId[]
  code?: string
  ship?: [string, string]
  agent?: string
  leak?: boolean
}

interface Alias {
  a: string
  for: string
  app?: string
  by: string
  made: string
  mails: number
  last: string
  on: boolean
  leak?: number
}

const ACCOUNTS: Account[] = [
  { id: "me", name: "Personal", addr: "alex@example.com", kind: "IMAP · SMTP", ok: true, unread: 3, accent: "primary" },
  {
    id: "work",
    name: "Work",
    addr: "alex@corp.example",
    kind: "Exchange via DavMail",
    ok: true,
    unread: 2,
    accent: "ok",
  },
  {
    id: "old",
    name: "Old mailbox",
    addr: "alex.old@example.net",
    kind: "IMAP",
    ok: false,
    unread: 0,
    accent: "warn",
    err: "Password rejected 2 days ago",
  },
]

const LABELS: { id: LabelId; name: string; icon: ReactNode; tone: MailFolderTone }[] = [
  { id: "code", name: "Codes", icon: <KeyRound />, tone: "ok" },
  { id: "receipt", name: "Receipts", icon: <Receipt />, tone: "primary" },
  { id: "ship", name: "Shipping", icon: <Package />, tone: "warn" },
  { id: "alias", name: "Via aliases", icon: <Shield />, tone: "agent" },
]

const MESSAGES: Message[] = [
  {
    id: "m1",
    acc: "me",
    from: "Greenleaf Market",
    fa: "no-reply@shop.example.com",
    to: "greenleaf.k7q2@alias.example",
    subj: "Your sign-in code",
    snip: "Use 482 113 to sign in. It expires in 10 minutes.",
    at: "14:22",
    unread: true,
    labels: ["code", "alias"],
    code: "482 113",
    agent: "Built-in agent used it to sign in · 14:22",
  },
  {
    id: "m2",
    acc: "me",
    from: "Parcelo",
    fa: "updates@track.example.net",
    to: "parcelo.mm31@alias.example",
    subj: "EX-2041 is out for delivery",
    snip: "Your parcel arrives today between 16:00 and 18:00.",
    at: "13:05",
    unread: true,
    labels: ["ship", "alias"],
    ship: ["EX-2041", "Today 16–18"],
  },
  {
    id: "m3",
    acc: "work",
    from: "Jonas Berg",
    fa: "jonas@corp.example",
    to: "alex@corp.example",
    subj: "Design review moved to 13:45",
    snip: "Hi Alex, the room was taken, so we start a bit later. Same link.",
    at: "11:40",
    unread: true,
    labels: [],
  },
  {
    id: "m4",
    acc: "me",
    from: "Café Example",
    fa: "bookings@cafe.example",
    to: "cafe.r8zz@alias.example",
    subj: "Table for 2 confirmed",
    snip: "See you tonight at 19:00. Reply to this email to change the booking.",
    at: "10:12",
    unread: false,
    labels: ["receipt", "alias"],
    agent: "Claude via MCP booked it · added to Calendar",
  },
  {
    id: "m5",
    acc: "me",
    from: "Mega Deals",
    fa: "promo@deals.example.org",
    to: "testshop.2bx9@alias.example",
    subj: "You won a prize!!!",
    snip: "Click here to claim your reward before it expires.",
    at: "09:31",
    unread: true,
    labels: ["alias"],
    leak: true,
  },
  {
    id: "m6",
    acc: "work",
    from: "IT Desk",
    fa: "it@corp.example",
    to: "alex@corp.example",
    subj: "Laptop update tonight",
    snip: "Leave your laptop on and plugged in after 20:00.",
    at: "Yesterday",
    unread: true,
    labels: [],
  },
  {
    id: "m7",
    acc: "me",
    from: "StreamBox",
    fa: "billing@streambox.example",
    to: "streambox.p0q4@alias.example",
    subj: "Receipt for December",
    snip: "€9.99 charged to your card ending 4242.",
    at: "Yesterday",
    unread: false,
    labels: ["receipt", "alias"],
    agent: "Added to Wallet · Subscriptions",
  },
]

const ALIASES: Alias[] = [
  {
    a: "greenleaf.k7q2@alias.example",
    for: "Greenleaf Market",
    app: "Greenleaf",
    by: "Built-in agent",
    made: "Nov 28",
    mails: 41,
    last: "14:22",
    on: true,
  },
  {
    a: "parcelo.mm31@alias.example",
    for: "Parcelo",
    app: "Parcelo",
    by: "you",
    made: "Nov 20",
    mails: 18,
    last: "13:05",
    on: true,
  },
  {
    a: "cafe.r8zz@alias.example",
    for: "Café Example",
    by: "Claude via MCP",
    made: "Dec 3",
    mails: 2,
    last: "10:12",
    on: true,
  },
  {
    a: "testshop.2bx9@alias.example",
    for: "Test Shop",
    app: "Test Shop",
    by: "Built-in agent",
    made: "Oct 14",
    mails: 96,
    last: "09:31",
    on: true,
    leak: 3,
  },
  {
    a: "streambox.p0q4@alias.example",
    for: "StreamBox",
    app: "StreamBox",
    by: "you",
    made: "Sep 2",
    mails: 12,
    last: "Yesterday",
    on: true,
  },
  {
    a: "newsly.zz81@alias.example",
    for: "Newsly",
    app: "Newsly",
    by: "Morning briefing",
    made: "Aug 30",
    mails: 0,
    last: "—",
    on: false,
  },
]

const warnIcon = <TriangleExclamationPoint />
const keyIcon = <KeyRound />
const packageIcon = <Package />
const shieldIcon = <Shield />
const serverIcon = <Server />
const searchIcon = <Search aria-hidden />
const leakActions = (
  <>
    <Button size="sm" variant="danger" onClick={fn()}>
      Turn off alias
    </Button>
    <Button size="sm" onClick={fn()}>
      Make a new one
    </Button>
  </>
)
const copyCode = <CopyButton copyLabel="Copy code" onClick={fn()} />
const openParcel = (
  <Button size="sm" onClick={fn()}>
    Open
  </Button>
)

const rewriteAction = (
  <Button size="sm" variant="agent" onClick={fn()}>
    <Sparkles aria-hidden />
    Rewrite with agent
  </Button>
)

function inBox(box: string, m: Message): boolean {
  return box === "all" || m.acc === box || m.labels.includes(box as LabelId)
}

function folderGroups(unread: number): MailFolderGroup[] {
  return [
    { id: "all", folders: [{ id: "all", name: "All inboxes", kind: "inbox", unread }] },
    {
      id: "boxes",
      label: "Mailboxes",
      folders: ACCOUNTS.map((a) => ({
        id: a.id,
        name: a.name,
        accent: a.accent,
        description: a.addr,
        unread: a.unread,
        error: a.ok ? undefined : a.err,
      })),
    },
    {
      id: "labels",
      label: "Sorted by agents",
      folders: LABELS.map((l) => {
        const count = MESSAGES.filter((m) => m.labels.includes(l.id)).length
        return { id: l.id, name: l.name, icon: l.icon, tone: l.tone, count, countLabel: `${count} messages` }
      }),
    },
  ]
}

function messageBadge(m: Message): ReactNode {
  if (!m.leak && !m.code && !m.agent) return undefined
  return (
    <>
      {m.leak && (
        <Tag size="sm" tone="danger">
          <TriangleExclamationPoint aria-hidden />
          Alias leaked?
        </Tag>
      )}
      {m.code && (
        <Tag size="sm" tone="ok" className="font-mono tabular-nums">
          <KeyRound aria-hidden />
          {m.code}
        </Tag>
      )}
      {m.agent && (
        <Tag size="sm" tone="agent">
          <Bot aria-hidden />
          Handled
        </Tag>
      )}
    </>
  )
}

function ReaderNotice({ m }: { m: Message }) {
  const account = ACCOUNTS.find((a) => a.id === m.acc)
  const alias = ALIASES.find((x) => x.a === m.to)
  return (
    <div className="grid min-w-0 gap-2.5">
      <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs">
        <Forward aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="text-muted-foreground">to</span>
        <span className="min-w-0 truncate font-mono" title={m.to}>
          {m.to}
        </span>
        {alias ? (
          <Tag size="sm" tone="agent">
            <Shield aria-hidden />
            <span className="min-w-0 truncate">Alias for {alias.for}</span>
          </Tag>
        ) : (
          <Tag size="sm">{account?.name ?? ""}</Tag>
        )}
      </div>
      {m.leak && alias && (
        <Callout tone="danger" icon={warnIcon} title={`This alias was made for ${alias.for}`} actions={leakActions}>
          Mail from {alias.leak ?? 0} other senders reached it, so the address probably leaked.
        </Callout>
      )}
      {m.code && (
        <Callout tone="success" icon={keyIcon} title={m.code} titleStyle="code" actions={copyCode}>
          Sign-in code · expires 14:32
        </Callout>
      )}
      {m.ship && (
        <Callout tone="warn" icon={packageIcon} title={m.ship[0]} titleStyle="mono" actions={openParcel}>
          Arrives {m.ship[1]} · tracked in Wallet
        </Callout>
      )}
      {m.agent && <AgentNote>{m.agent}</AgentNote>}
    </div>
  )
}

function Reader({ m }: { m: Message }) {
  const [draft, setDraft] = useState(false)
  const notice = useMemo(() => <ReaderNotice m={m} />, [m])
  const from = useMemo(() => <span className="min-w-0 truncate font-mono">{m.to}</span>, [m.to])
  const footer = useMemo(
    () =>
      draft ? (
        <div className="rounded-lg border border-border bg-surface p-3">
          <MailComposer
            variant="reply"
            fromLabel="Reply from"
            from={from}
            bodyLabel="Reply"
            defaultValue={{ to: m.fa, cc: "", subject: `Re: ${m.subj}`, body: "Thanks, see you then." }}
            onSend={fn()}
            onDiscard={() => setDraft(false)}
            extraActions={rewriteAction}
          />
        </div>
      ) : (
        <div className="flex min-w-0 flex-wrap gap-1.5">
          {["Thanks!", "Can we move it?", "Please cancel"].map((q) => (
            <Chip key={q} onClick={() => setDraft(true)}>
              {q}
            </Chip>
          ))}
          <Chip onClick={() => setDraft(true)}>
            <Sparkles aria-hidden />
            Draft a reply
          </Chip>
        </div>
      ),
    [draft, from, m],
  )
  return (
    <div className="grid min-w-0 content-start">
      <MessageView
        subject={m.subj}
        from={{ name: m.from, address: m.fa }}
        time={m.at}
        body={`${m.snip}\n\nThis is a preview of the message body. Remote images are blocked until you load them.`}
        notice={notice}
        footer={footer}
        actions={
          <>
            <IconButton size="sm" variant="ghost" label="Reply" onClick={() => setDraft(true)}>
              <Reply aria-hidden />
            </IconButton>
            <IconButton size="sm" variant="ghost" label="Archive" onClick={fn()}>
              <Archive aria-hidden />
            </IconButton>
            <IconButton size="sm" variant="ghost" label="Delete" onClick={fn()}>
              <Trash aria-hidden />
            </IconButton>
            <span className="flex-1" />
            <MoreMenu label="More">
              <DropdownMenuItem onSelect={fn()}>Mark as unread</DropdownMenuItem>
              <DropdownMenuItem onSelect={fn()}>Load remote images</DropdownMenuItem>
              <DropdownMenuItem onSelect={fn()}>Show original</DropdownMenuItem>
            </MoreMenu>
          </>
        }
      />
    </div>
  )
}

function MailTab({ initialBox }: { initialBox: string }) {
  const [box, setBox] = useState(initialBox)
  const [selected, setSelected] = useState("m1")
  const [read, setRead] = useState<readonly string[]>([])
  const isUnread = (m: Message) => m.unread && !read.includes(m.id)
  const summaries: MailMessageSummary[] = MESSAGES.filter((m) => inBox(box, m)).map((m) => ({
    id: m.id,
    from: m.from,
    fromAddress: m.fa,
    subject: m.subj,
    preview: m.snip,
    time: m.at,
    unread: isUnread(m),
    accent: ACCOUNTS.find((a) => a.id === m.acc)?.accent,
    badge: messageBadge(m),
  }))
  const current = MESSAGES.find((m) => m.id === selected) ?? MESSAGES[0]
  return (
    <div className="grid h-full min-h-0 grid-cols-[15rem_minmax(17rem,1fr)_minmax(0,1.25fr)]">
      <div className="min-h-0 overflow-y-auto border-e border-border bg-background p-1.5">
        <MailFolderList
          label="Mailboxes"
          groups={folderGroups(MESSAGES.filter(isUnread).length)}
          selectedId={box}
          onSelect={setBox}
        />
      </div>
      <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] border-e border-border">
        <div className="flex min-h-9.5 min-w-0 items-center gap-2 border-b border-border px-3 py-1.5">
          <Input
            variant="search"
            aria-label="Search mail"
            placeholder="Search mail"
            start={searchIcon}
            className="flex-1"
          />
          <IconButton label="Write" onClick={fn()}>
            <Plus aria-hidden />
          </IconButton>
        </div>
        <div className="min-h-0 overflow-y-auto">
          <MessageList
            label="Messages"
            messages={summaries}
            selectedId={selected}
            onSelect={(id) => {
              setSelected(id)
              setRead((r) => (r.includes(id) ? r : [...r, id]))
            }}
            emptyTitle="Nothing here"
            emptyDescription="No mail in this box."
          />
        </div>
      </div>
      <div className="min-h-0 overflow-y-auto">{current && <Reader key={current.id} m={current} />}</div>
    </div>
  )
}

function AliasRow({ x }: { x: Alias }) {
  return (
    <div
      className={cn(
        "grid min-h-14 min-w-0 grid-cols-[auto_minmax(0,1fr)_auto_auto_auto_auto_auto] items-center gap-2.5 py-2 ps-3 pe-2.5",
        x.leak && "bg-danger/5",
      )}
    >
      <span aria-hidden className={cn("grid size-5 place-items-center", !x.on && "opacity-50")}>
        {x.app ? (
          <AppIcon name={x.app} size="sm" />
        ) : (
          <span className="squircle grid size-5 place-items-center rounded-md bg-muted text-muted-foreground [&_svg]:size-3.5">
            <Globe />
          </span>
        )}
      </span>
      <span className={cn("grid min-w-0 leading-snug", !x.on && "opacity-50")}>
        <span className="min-w-0 truncate font-mono text-xs font-medium" title={x.a}>
          {x.a}
        </span>
        <span className="min-w-0 truncate text-2xs text-muted-foreground" dir="auto">
          For {x.for} · made {x.made} by {x.by}
        </span>
        {x.leak && (
          <Tag size="sm" tone="danger" className="mt-0.75 justify-self-start">
            <TriangleExclamationPoint aria-hidden />
            {x.leak} unexpected senders
          </Tag>
        )}
      </span>
      <span className={cn("grid justify-items-end leading-tight", !x.on && "opacity-50")}>
        <b className="text-base font-semibold tabular-nums">{x.mails}</b>
        <span className="text-2xs text-muted-foreground">mails</span>
      </span>
      <span className="min-w-14 text-end text-2xs whitespace-nowrap text-muted-foreground tabular-nums">{x.last}</span>
      <CopyButton copyLabel={`Copy ${x.a}`} onClick={fn()} />
      <Switch aria-label={`Alias ${x.a}`} defaultChecked={x.on} onCheckedChange={fn()} />
      <MoreMenu label={`Menu for ${x.a}`}>
        <DropdownMenuItem onSelect={fn()}>Show mail</DropdownMenuItem>
        <DropdownMenuItem onSelect={fn()}>Rename note</DropdownMenuItem>
        <DropdownMenuItem onSelect={fn()}>Block a sender</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="danger" onSelect={fn()}>
          Delete alias
        </DropdownMenuItem>
      </MoreMenu>
    </div>
  )
}

function AliasesTab() {
  const [query, setQuery] = useState("")
  const q = query.trim().toLowerCase()
  const shown = ALIASES.filter((x) => !q || `${x.a} ${x.for}`.toLowerCase().includes(q))
  return (
    <div className="grid max-w-220 min-w-0 content-start gap-5 px-5.5 pt-4 pb-8">
      <SettingsGroup>
        <SettingsRow
          icon={shieldIcon}
          label="SimpleLogin"
          description="Key from Stash: simplelogin-api · 6 of 15 aliases used · domain alias.example"
        >
          <Tag tone="ok">Connected</Tag>
          <Button size="sm" onClick={fn()}>
            Manage
          </Button>
        </SettingsRow>
      </SettingsGroup>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-2.5">
        <KpiTile label="Aliases" value="6" tone="agent" />
        <KpiTile label="Mails forwarded" value="169" tone="primary" />
        <KpiTile label="Probably leaked" value="1" tone="danger" />
        <KpiTile label="Blocked this week" value="23" />
      </div>
      <SettingsGroup
        title="Aliases"
        action={
          <>
            <Input
              variant="search"
              aria-label="Find an alias"
              placeholder="Find an alias"
              start={searchIcon}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-52 max-w-full"
            />
            <Button size="sm" variant="primary" onClick={fn()}>
              <Plus aria-hidden />
              New alias
            </Button>
          </>
        }
      >
        {shown.length ? (
          shown.map((x) => <AliasRow key={x.a} x={x} />)
        ) : (
          <Empty icon={shieldIcon} title="No aliases match" description="Try a site name." />
        )}
      </SettingsGroup>
      <SettingsGroup title="Agents and aliases">
        <SettingsRow
          label="Make a new alias for every sign-up"
          description="Agents use it instead of your real address"
        >
          <Switch aria-label="Make a new alias for every sign-up" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow label="Name aliases after">
          <SettingsSelect
            label="Name aliases after"
            defaultValue="Site + random"
            options={["Site + random", "Random words", "Random letters"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Turn off an alias that leaks" description="When mail from other senders keeps arriving">
          <SettingsSelect
            label="Turn off leaking aliases"
            defaultValue="Ask me"
            options={["Ask me", "Automatically", "Never"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Forward to">
          <SettingsSelect
            label="Forward aliases to"
            defaultValue="alex@example.com"
            options={ACCOUNTS.filter((a) => a.ok).map((a) => a.addr)}
            onValueChange={fn()}
          />
        </SettingsRow>
      </SettingsGroup>
    </div>
  )
}

function AccountCard({ a }: { a: Account }) {
  return (
    <article
      className={cn(
        "grid min-w-0 content-start gap-2 rounded-lg border border-border bg-surface p-3",
        !a.ok && "border-danger/35",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <MailAccountDot accent={a.accent} />
        <div className="grid min-w-0 flex-1">
          <span className="min-w-0 truncate text-sm font-medium" title={a.name}>
            {a.name}
          </span>
          <span className="min-w-0 truncate font-mono text-2xs text-muted-foreground" title={a.addr}>
            {a.addr}
          </span>
        </div>
        <MoreMenu label={`${a.name} menu`}>
          <DropdownMenuItem onSelect={fn()}>Edit</DropdownMenuItem>
          <DropdownMenuItem onSelect={fn()}>Folders to sync</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onSelect={fn()}>
            Remove
          </DropdownMenuItem>
        </MoreMenu>
      </div>
      <div className="flex min-w-0 flex-wrap gap-1">
        <Tag>{a.kind}</Tag>
        {a.ok ? <Tag tone="ok">Synced 2 min ago</Tag> : <Tag tone="danger">{a.err ?? ""}</Tag>}
      </div>
      {!a.ok && (
        <div>
          <Button size="sm" onClick={fn()}>
            Sign in again
          </Button>
        </div>
      )}
    </article>
  )
}

const ports = [
  ["IMAP", "1143"],
  ["SMTP", "1025"],
  ["CalDAV", "1080"],
  ["LDAP", "1389"],
] as const

function AccountsTab() {
  return (
    <div className="grid max-w-220 min-w-0 content-start gap-5 px-5.5 pt-4 pb-8">
      <section className="grid min-w-0 gap-1.5">
        <div className="flex min-h-6 min-w-0 flex-wrap items-center gap-2 ps-1">
          <h2 className="min-w-0 flex-1 truncate text-label font-semibold text-muted-foreground">Mailboxes</h2>
          <Button size="sm" variant="primary" onClick={fn()}>
            <Plus aria-hidden />
            Add a mailbox
          </Button>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-2.5">
          {ACCOUNTS.map((a) => (
            <AccountCard key={a.id} a={a} />
          ))}
        </div>
      </section>
      <SettingsGroup title="DavMail gateway · Exchange and Microsoft 365 as plain IMAP, SMTP and CalDAV">
        <SettingsRow
          icon={serverIcon}
          label="DavMail 6.3"
          description="Container on lab.example.net · internal network only"
        >
          <Tag tone="ok">
            <StatusDot status="ok" label={null} />
            Running
          </Tag>
          <Button size="sm" onClick={fn()}>
            Restart
          </Button>
        </SettingsRow>
        <SettingsRow label="Mode" description="How DavMail signs in to Exchange">
          <SettingsSelect
            label="DavMail mode"
            defaultValue="Microsoft 365 · modern"
            options={[
              "Microsoft 365 · modern",
              "Microsoft 365 · interactive",
              "Exchange Web Services",
              "Outlook Web Access",
            ]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Server">
          <code className="min-w-0 font-mono text-xs [overflow-wrap:anywhere]">
            https://outlook.example.com/EWS/Exchange.asmx
          </code>
        </SettingsRow>
        <SettingsRow label="Sign-in" description="Token kept in Stash as davmail-work">
          <Tag tone="ok">Valid · 54 days</Tag>
          <Button size="sm" onClick={fn()}>
            Renew
          </Button>
        </SettingsRow>
        <SettingsRow label="Ports">
          {ports.map(([name, port]) => (
            <Tag key={name} tone="outline">
              <span>{name}</span>
              <b className="font-mono text-foreground tabular-nums">{port}</b>
            </Tag>
          ))}
        </SettingsRow>
        <SettingsRow label="Also share" description="Calendars and the address book reach Calendar and Contacts">
          <Switch aria-label="Share calendars and contacts" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow label="Logs" description="Connection events only, no mail content">
          <Button size="sm" onClick={fn()}>
            Open logs
          </Button>
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="What agents may do">
        <SettingsRow label="Read mail">
          <SettingsSelect
            label="Agents may read"
            defaultValue="Codes and receipts only"
            options={["Nothing", "Codes and receipts only", "Everything"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Send mail" description="Every message waits for your approval">
          <SettingsSelect
            label="Agents may send"
            defaultValue="Ask first"
            options={["Never", "Ask first", "Replies only"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Use codes from mail to sign in" description="Codes are used once and never shown in chats">
          <Switch aria-label="Use codes from mail" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow label="Mailboxes agents may see">
          <span className="text-sm text-muted-foreground">Personal, Work</span>
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Sync">
        <SettingsRow label="Check for new mail">
          <SettingsSelect
            label="Check for new mail"
            defaultValue="Push (IMAP IDLE)"
            options={["Push (IMAP IDLE)", "Every 5 min", "Every 15 min"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Keep a copy on this server" description="So agents and search work offline">
          <SettingsSelect
            label="Keep a copy"
            defaultValue="Last 90 days"
            options={["Last 30 days", "Last 90 days", "Everything"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Load remote images">
          <SettingsSelect
            label="Load remote images"
            defaultValue="Never"
            options={["Never", "From contacts", "Always"]}
            onValueChange={fn()}
          />
        </SettingsRow>
      </SettingsGroup>
    </div>
  )
}

function MailPage({ initialTab = "mail", initialBox = "all" }: { initialTab?: Tab; initialBox?: string }) {
  const [tab, setTab] = useState<Tab>(initialTab)
  const synced = ACCOUNTS.filter((a) => a.ok).length
  const aliasesOn = ALIASES.filter((a) => a.on).length
  const tabs = useMemo(
    () => (
      <SegmentedControl aria-label="Mail view" value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <SegmentedControlItem value="mail">Mail</SegmentedControlItem>
        <SegmentedControlItem value="aliases">Aliases</SegmentedControlItem>
        <SegmentedControlItem value="accounts">Accounts</SegmentedControlItem>
      </SegmentedControl>
    ),
    [tab],
  )
  return (
    <PageShell
      section="mail"
      title="Mail"
      subtitle="Your mailboxes, aliases and DavMail"
      tabs={tabs}
      status={`${synced} of ${ACCOUNTS.length} mailboxes synced · ${aliasesOn} aliases on · DavMail running`}
    >
      {tab === "mail" ? <MailTab initialBox={initialBox} /> : tab === "aliases" ? <AliasesTab /> : <AccountsTab />}
    </PageShell>
  )
}

const meta = {
  title: "Pages/Mail",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <MailPage /> }

export const Aliases: Story = { render: () => <MailPage initialTab="aliases" /> }

export const Accounts: Story = { render: () => <MailPage initialTab="accounts" /> }

export const EmptyMailbox: Story = { render: () => <MailPage initialBox="old" /> }
