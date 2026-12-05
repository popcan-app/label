import {
  Button,
  Callout,
  CallList,
  CodeCard,
  DropdownMenuItem,
  DropdownMenuSeparator,
  IconButton,
  LineSettings,
  LineTag,
  MessageThread,
  MoreMenu,
  ParcelCard,
  ReplyComposer,
  SegmentedControl,
  SegmentedControlItem,
  SettingsGroup,
  SettingsRow,
  SettingsSelect,
  SmsThreadList,
  StatusDot,
  Switch,
  Tag,
  VoicemailPlayer,
  cn,
  type CallEntry,
  type LineSettingsValue,
  type MailAccent,
  type SmsThreadSummary,
  type ThreadMessage,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot, Cloud, KeyRound, MessageSquare, Phone, Plug, Plus, TriangleExclamationPoint } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Tab = "sms" | "calls" | "lines"
type LineId = "us" | "uk" | "sip" | "tmp"

interface Line {
  id: LineId
  num: string
  label: string
  short: string
  prov: string
  caps: ("SMS" | "Voice")[]
  cost: string
  on: boolean
  accent: MailAccent
  calls: string
  sms: string
}

interface Sms {
  dir: "in" | "out"
  text: string
  at: string
  code?: string
  expires?: number
  parcel?: boolean
  agent?: string
}

interface Thread {
  id: string
  who: string
  num: string
  line: LineId
  unread?: number
  spam?: boolean
  msgs: Sms[]
}

const LINES: Line[] = [
  {
    id: "us",
    num: "+1 555 0101",
    label: "US number",
    short: "US",
    prov: "Twilio",
    caps: ["SMS", "Voice"],
    cost: "$1.15 / mo",
    on: true,
    accent: "primary",
    calls: "Rings Phone 6.1″",
    sms: "Inbox, agents read codes",
  },
  {
    id: "uk",
    num: "+44 7700 900456",
    label: "UK number",
    short: "UK",
    prov: "Telnyx",
    caps: ["SMS"],
    cost: "$1.00 / mo",
    on: true,
    accent: "danger",
    calls: "—",
    sms: "Inbox",
  },
  {
    id: "sip",
    num: "alex@sip.example",
    label: "Home SIP",
    short: "Home",
    prov: "SIP account",
    caps: ["Voice"],
    cost: "Own server",
    on: true,
    accent: "ok",
    calls: "Agent answers, then voicemail",
    sms: "—",
  },
  {
    id: "tmp",
    num: "+1 555 0177",
    label: "Sign-ups",
    short: "Sign-ups",
    prov: "Twilio",
    caps: ["SMS"],
    cost: "$1.15 / mo",
    on: false,
    accent: "agent",
    calls: "—",
    sms: "Agents only",
  },
]

const THREADS: Thread[] = [
  {
    id: "t1",
    who: "Greenleaf",
    num: "+1 555 0150",
    line: "us",
    unread: 1,
    msgs: [
      {
        dir: "in",
        text: "Your Greenleaf code is 739 204. Don't share it.",
        at: "14:20",
        code: "739 204",
        expires: 252,
        agent: "Built-in agent used it · 14:20",
      },
    ],
  },
  {
    id: "t2",
    who: "Mira Okafor",
    num: "+1 555 0142",
    line: "us",
    unread: 1,
    msgs: [
      { dir: "in", text: "Are we still on for dinner tonight?", at: "14:05" },
      { dir: "out", text: "Yes! 19:00 at Café Example.", at: "14:07" },
      { dir: "in", text: "Perfect, see you 🙂", at: "14:08" },
    ],
  },
  {
    id: "t3",
    who: "Test Shop",
    num: "+44 7700 900999",
    line: "uk",
    msgs: [
      {
        dir: "in",
        text: "Test Shop: confirm your phone with 551 090.",
        at: "Yesterday",
        code: "551 090",
        agent: "Claude via MCP finished the sign-up",
      },
    ],
  },
  {
    id: "t4",
    who: "Parcelo",
    num: "+1 555 0177",
    line: "us",
    msgs: [
      {
        dir: "in",
        text: "EX-2041 arrives today 16:00–18:00. Reply 1 to leave it at the door.",
        at: "13:00",
        parcel: true,
      },
      { dir: "out", text: "1", at: "13:02", agent: "Built-in agent replied, as your Parcelo rule says" },
    ],
  },
  {
    id: "t5",
    who: "+1 555 0188",
    num: "+1 555 0188",
    line: "us",
    spam: true,
    msgs: [{ dir: "in", text: "Your account is locked! Verify at example.test/now", at: "10:02" }],
  },
]

const warnIcon = <TriangleExclamationPoint />
const callIcon = <Phone />
const smsIcon = <MessageSquare />
const PARCEL_STEPS = [
  { id: "label", label: "Label made", time: "Dec 2" },
  { id: "transit", label: "In transit", time: "Dec 3" },
  { id: "out", label: "Out for delivery", time: "Today 08:10" },
  { id: "done", label: "Delivered" },
]
const blockNumber = (
  <Button size="sm" variant="danger" onClick={fn()}>
    Block number
  </Button>
)
const cloudIcon = <Cloud />
const plugIcon = <Plug />

function lineOf(id: LineId): Line {
  return LINES.find((l) => l.id === id) ?? (LINES[0] as Line)
}

const lineTags = new Map<LineId, ReactNode>(
  LINES.map((l) => [l.id, <LineTag key={l.id} accent={l.accent} label={l.label} />]),
)

const peaks = Array.from({ length: 96 }, (_, i) => Math.abs(Math.sin(i / 4)) * 0.6 + ((i * 29) % 13) / 40)

const voicemail = (
  <VoicemailPlayer
    label="Voicemail from Unknown caller"
    durationSeconds={52}
    peaks={peaks}
    onPlayingChange={fn()}
    transcript="Hi, this is the clinic calling to confirm your appointment on Friday at ten. Please call us back."
  />
)

const CALLS: CallEntry[] = [
  {
    id: "c1",
    name: "Unknown caller",
    number: "+1 555 0193",
    direction: "incoming",
    time: "14:40",
    durationSeconds: 52,
    line: lineTags.get("sip"),
    voicemail,
    note: "Agent answered and took a message",
  },
  {
    id: "c2",
    name: "Mira Okafor",
    number: "+1 555 0142",
    direction: "missed",
    time: "13:58",
    line: lineTags.get("us"),
  },
  {
    id: "c3",
    name: "Parcelo Courier",
    number: "+1 555 0177",
    direction: "incoming",
    time: "12:31",
    durationSeconds: 72,
    line: lineTags.get("us"),
    note: "Agent answered: parcel goes to locker 14",
  },
  {
    id: "c4",
    name: "Café Example",
    number: "+1 555 0199",
    direction: "outgoing",
    time: "Yesterday",
    durationSeconds: 48,
    line: lineTags.get("sip"),
    note: "Claude via MCP booked a table",
  },
  {
    id: "c5",
    name: "+1 555 0188",
    number: "+1 555 0188",
    direction: "blocked",
    time: "10:02",
    line: lineTags.get("us"),
  },
]

function threadBadge(t: Thread): ReactNode {
  if (!t.spam && !t.msgs.some((m) => m.code)) return undefined
  return (
    <>
      {t.spam && (
        <Tag size="sm" tone="danger">
          Spam likely
        </Tag>
      )}
      {t.msgs.some((m) => m.code) && (
        <Tag size="sm" tone="ok">
          <KeyRound aria-hidden />
          Code
        </Tag>
      )}
    </>
  )
}

function threadMessages(t: Thread): ThreadMessage[] {
  return t.msgs.map((m, i) => ({
    id: `${t.id}-${i}`,
    direction: m.dir,
    text: m.text,
    time: m.at,
    attachment: m.code ? (
      <CodeCard
        code={m.code}
        source={`SMS from ${t.who}`}
        remainingSeconds={m.expires ?? 0}
        totalSeconds={m.expires ? 600 : undefined}
        onCopy={fn()}
      />
    ) : m.parcel ? (
      <ParcelCard
        carrier={t.who}
        trackingId="EX-2041"
        steps={PARCEL_STEPS}
        currentStep={2}
        eta="Arrives today 16:00–18:00"
      />
    ) : undefined,
    note: m.agent ? (
      <>
        <Bot aria-hidden />
        <span className="min-w-0" dir="auto">
          {m.agent}
        </span>
      </>
    ) : undefined,
  }))
}

function ThreadView({ t }: { t: Thread }) {
  const line = lineOf(t.line)
  const canSms = line.caps.includes("SMS")
  const [draft, setDraft] = useState("")
  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)_auto]">
      <div className="flex min-h-9.5 min-w-0 flex-wrap items-center gap-2 border-b border-border px-3 py-1.5">
        <div className="grid min-w-0 flex-1 leading-snug">
          <span dir="auto" className="min-w-0 truncate text-sm font-medium" title={t.who}>
            {t.who}
          </span>
          <span dir="ltr" className="min-w-0 truncate text-start font-mono text-2xs text-muted-foreground tabular-nums">
            {t.num}
          </span>
        </div>
        {lineTags.get(t.line)}
        <IconButton label={`Call ${t.who}`} onClick={fn()}>
          <Phone aria-hidden />
        </IconButton>
        <MoreMenu label="More">
          <DropdownMenuItem onSelect={fn()}>Add to contacts</DropdownMenuItem>
          <DropdownMenuItem onSelect={fn()}>Mark as unread</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onSelect={fn()}>
            Block number
          </DropdownMenuItem>
        </MoreMenu>
      </div>
      <div className="min-h-0 overflow-y-auto">
        <div className="grid min-h-full min-w-0 content-end gap-1.5 px-4.5 py-4">
          {t.spam && (
            <Callout tone="danger" icon={warnIcon} title="Looks like phishing" actions={blockNumber}>
              The link points to a site that is not your bank. Popcan blocked previews.
            </Callout>
          )}
          <MessageThread label={`Messages with ${t.who}`} inLabel="They" messages={threadMessages(t)} />
        </div>
      </div>
      <ReplyComposer
        variant="inline"
        label="Message"
        value={draft}
        onValueChange={setDraft}
        onSend={() => setDraft("")}
        placeholder={canSms ? "Text message" : "This line can't send SMS"}
        disabled={!canSms}
        disabledReason="This line has no SMS"
        from={`From ${line.num}`}
        onAssist={() => setDraft("Thanks, got it!")}
        maxLength={1600}
      />
    </div>
  )
}

function MessagesTab({ initialThread }: { initialThread: string }) {
  const [filter, setFilter] = useState<"all" | LineId>("all")
  const [selected, setSelected] = useState(initialThread)
  const [read, setRead] = useState<readonly string[]>([])
  const visible = THREADS.filter((t) => filter === "all" || t.line === filter)
  const summaries: SmsThreadSummary[] = visible.map((t) => {
    const last = t.msgs.at(-1)
    return {
      id: t.id,
      contact: t.who,
      number: t.num,
      preview: last ? `${last.dir === "out" ? "You: " : ""}${last.text}` : "",
      time: last?.at ?? "",
      unread: read.includes(t.id) ? 0 : (t.unread ?? 0),
      line: lineTags.get(t.line),
      badge: threadBadge(t),
    }
  })
  const current = THREADS.find((t) => t.id === selected) ?? THREADS[0]
  return (
    <div className="grid h-full min-h-0 grid-cols-[20rem_minmax(0,1fr)]">
      <div className="grid min-h-0 grid-rows-[auto_minmax(0,1fr)] border-e border-border bg-background">
        <div className="flex min-h-9.5 min-w-0 items-center border-b border-border px-3 py-1.5">
          <SegmentedControl
            aria-label="Line"
            value={filter}
            onValueChange={(v) => setFilter(v as "all" | LineId)}
            className="w-full"
          >
            <SegmentedControlItem value="all">All lines</SegmentedControlItem>
            {LINES.filter((l) => l.caps.includes("SMS")).map((l) => (
              <SegmentedControlItem key={l.id} value={l.id}>
                {l.short}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
        <div className="min-h-0 overflow-y-auto">
          <SmsThreadList
            label="Conversations"
            threads={summaries}
            selectedId={selected}
            onSelect={(id) => {
              setSelected(id)
              setRead((r) => (r.includes(id) ? r : [...r, id]))
            }}
            emptyTitle="No messages"
            emptyDescription="Nothing on this line yet."
          />
        </div>
      </div>
      <div className="min-h-0">{current && <ThreadView key={current.id} t={current} />}</div>
    </div>
  )
}

function CallsTab() {
  return (
    <div className="grid max-w-220 min-w-0 content-start gap-5 px-5.5 pt-4 pb-8">
      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        <CallList
          label="Recent calls"
          calls={CALLS}
          showAvatars={false}
          noteVariant="line"
          onCallBack={fn()}
          callBackLabel={(name) => `Call back ${name}`}
        />
      </div>
      <SettingsGroup title="Calls">
        <SettingsRow
          label="Agent answers unknown numbers"
          description="It asks who is calling and leaves you a summary"
        >
          <Switch aria-label="Agent answers unknown numbers" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow label="Voicemail" description="Transcribed on your server">
          <Switch aria-label="Voicemail" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow label="Record calls" description="Only where the law of both sides allows it">
          <Switch aria-label="Record calls" onCheckedChange={fn()} />
        </SettingsRow>
        <SettingsRow label="Block likely spam">
          <Switch aria-label="Block likely spam" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
      </SettingsGroup>
    </div>
  )
}

const lineIconTone: Record<MailAccent, string> = {
  primary: "bg-primary/16 text-primary",
  ok: "bg-ok/16 text-ok",
  warn: "bg-warn/16 text-warn",
  agent: "bg-agent/16 text-agent",
  danger: "bg-danger/16 text-danger",
  brand: "bg-brand/16 text-brand",
}

function LineCard({ l }: { l: Line }) {
  return (
    <article
      className={cn(
        "grid min-w-0 content-start gap-2.5 rounded-lg border border-border bg-surface px-3.5 py-3",
        !l.on && "opacity-60",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden
          className={cn(
            "squircle grid size-9 shrink-0 place-items-center rounded-xl [&_svg]:size-4",
            lineIconTone[l.accent],
          )}
        >
          {l.caps.includes("Voice") ? callIcon : smsIcon}
        </span>
        <div className="grid min-w-0 flex-1">
          <span
            dir="ltr"
            className="min-w-0 truncate text-start font-mono text-base font-semibold tabular-nums"
            title={l.num}
          >
            {l.num}
          </span>
          <span className="min-w-0 truncate text-2xs text-muted-foreground">
            {l.label} · {l.prov}
          </span>
        </div>
        <Switch aria-label={`Line ${l.label}`} defaultChecked={l.on} onCheckedChange={fn()} />
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-1 text-xs">
        {l.caps.map((c) => (
          <Tag key={c}>{c}</Tag>
        ))}
        {!l.on && <Tag tone="warn">Paused</Tag>}
        <span className="ms-auto text-xs text-muted-foreground tabular-nums">{l.cost}</span>
      </div>
      <dl className="grid min-w-0 grid-cols-[2.75rem_minmax(0,1fr)] gap-x-2 gap-y-1 text-xs">
        <dt className="text-muted-foreground">Calls</dt>
        <dd className="min-w-0 truncate" title={l.calls}>
          {l.calls}
        </dd>
        <dt className="text-muted-foreground">SMS</dt>
        <dd className="min-w-0 truncate" title={l.sms}>
          {l.sms}
        </dd>
      </dl>
      <div className="flex min-w-0 items-center justify-between gap-2">
        <Button size="sm" variant="flat" onClick={fn()}>
          Routing
        </Button>
        <MoreMenu label={`${l.label} menu`}>
          <DropdownMenuItem onSelect={fn()}>Rename</DropdownMenuItem>
          <DropdownMenuItem onSelect={fn()}>Show usage</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onSelect={fn()}>
            Release number
          </DropdownMenuItem>
        </MoreMenu>
      </div>
    </article>
  )
}

const services = [
  { name: "Twilio", detail: "Numbers in 100+ countries · SMS and voice", sip: false },
  { name: "Telnyx", detail: "SMS and SIP trunking", sip: false },
  { name: "Vonage", detail: "SMS and voice", sip: false },
  { name: "SIP account", detail: "Any provider or your own Asterisk", sip: true },
] as const

const FORWARD_OPTIONS = [
  { value: "phone", label: "Phone 6.1″" },
  { value: "agent", label: "Built-in agent" },
  { value: "sip", label: "alex@sip.example" },
]

function UsLineSettings() {
  const [value, setValue] = useState<LineSettingsValue>({
    label: "US number",
    forwarding: true,
    forwardTo: "phone",
    voicemail: true,
    sms: true,
  })
  return (
    <LineSettings
      title="US number settings"
      number="+1 555 0101"
      value={value}
      onChange={setValue}
      forwardOptions={FORWARD_OPTIONS}
      labelError={value.label.trim() === "" ? "Give the line a name" : undefined}
    />
  )
}

function LinesTab() {
  return (
    <div className="grid max-w-220 min-w-0 content-start gap-5 px-5.5 pt-4 pb-8">
      <section className="grid min-w-0 gap-1.5">
        <div className="flex min-h-6 min-w-0 flex-wrap items-center gap-2 ps-1">
          <h2 className="min-w-0 flex-1 truncate text-label font-semibold text-muted-foreground">Your lines</h2>
          <Button size="sm" variant="primary" onClick={fn()}>
            <Plus aria-hidden />
            Add a line
          </Button>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-2.5">
          {LINES.map((l) => (
            <LineCard key={l.id} l={l} />
          ))}
        </div>
      </section>
      <UsLineSettings />
      <section className="grid min-w-0 gap-1.5">
        <h2 className="min-w-0 truncate ps-1 text-label font-semibold text-muted-foreground">Connect a service</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(13.75rem,1fr))] gap-2.5">
          {services.map((s) => (
            <Button
              key={s.name}
              tilt={0.5}
              onClick={fn()}
              className="squircle flex min-w-0 justify-start gap-2.5 rounded-xl px-3 py-2.5 text-start whitespace-normal"
            >
              <span
                aria-hidden
                className={cn(
                  "squircle grid size-7.5 shrink-0 place-items-center rounded-lg",
                  s.sip ? "bg-ok-soft text-ok" : "bg-primary-soft text-primary",
                )}
              >
                {s.sip ? plugIcon : cloudIcon}
              </span>
              <span className="grid min-w-0 flex-1 leading-snug">
                <span className="min-w-0 truncate text-sm font-medium">{s.name}</span>
                <span className="min-w-0 truncate text-label font-normal text-muted-foreground" title={s.detail}>
                  {s.detail}
                </span>
              </span>
            </Button>
          ))}
        </div>
      </section>
      <SettingsGroup title="SIP server">
        <SettingsRow label="Built-in SIP endpoint" description="Devices and agents register here">
          <Tag tone="ok">
            <StatusDot status="ok" label={null} />
            Running
          </Tag>
        </SettingsRow>
        <SettingsRow label="Registered">
          <span className="text-sm text-muted-foreground">Phone 6.1″, built-in agent</span>
        </SettingsRow>
        <SettingsRow label="Codecs">
          <code className="font-mono text-xs">Opus, G.722, PCMU</code>
        </SettingsRow>
        <SettingsRow label="Encryption" description="TLS for signalling, SRTP for audio">
          <Switch aria-label="SIP encryption" defaultChecked onCheckedChange={fn()} />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="What agents may do">
        <SettingsRow label="Read SMS">
          <SettingsSelect
            label="Agents may read SMS"
            defaultValue="Codes only"
            options={["Nothing", "Codes only", "Everything"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Send SMS">
          <SettingsSelect
            label="Agents may send SMS"
            defaultValue="Ask first"
            options={["Never", "Ask first", "Replies to rules"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Answer calls">
          <SettingsSelect
            label="Agents may answer"
            defaultValue="Unknown numbers"
            options={["Never", "Unknown numbers", "All calls"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Place calls">
          <SettingsSelect
            label="Agents may call"
            defaultValue="Ask first"
            options={["Never", "Ask first"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Number for sign-ups" description="Agents use it when a site asks for a phone">
          <SettingsSelect
            label="Sign-up number"
            defaultValue="+1 555 0177 · Sign-ups"
            options={LINES.map((l) => `${l.num} · ${l.label}`)}
            onValueChange={fn()}
          />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Spending">
        <SettingsRow label="This month" description="Numbers, SMS and minutes">
          <b className="text-sm tabular-nums">$7.42</b>
        </SettingsRow>
        <SettingsRow label="Stop at" description="Lines pause when reached">
          <span className="text-sm tabular-nums">$20.00</span>
        </SettingsRow>
      </SettingsGroup>
    </div>
  )
}

function NumbersPage({ initialTab = "sms", initialThread = "t1" }: { initialTab?: Tab; initialThread?: string }) {
  const [tab, setTab] = useState<Tab>(initialTab)
  const tabs = useMemo(
    () => (
      <SegmentedControl aria-label="Numbers view" value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <SegmentedControlItem value="sms">Messages</SegmentedControlItem>
        <SegmentedControlItem value="calls">Calls</SegmentedControlItem>
        <SegmentedControlItem value="lines">Lines</SegmentedControlItem>
      </SegmentedControl>
    ),
    [tab],
  )
  return (
    <PageShell
      section="sip"
      title="Numbers"
      subtitle="SMS and calls on your own phone numbers"
      tabs={tabs}
      status={`${LINES.filter((l) => l.on).length} lines on · ${THREADS.length} conversations · $7.42 this month`}
    >
      {tab === "sms" ? <MessagesTab initialThread={initialThread} /> : tab === "calls" ? <CallsTab /> : <LinesTab />}
    </PageShell>
  )
}

const meta = {
  title: "Pages/Numbers",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <NumbersPage /> }

export const Conversation: Story = { render: () => <NumbersPage initialThread="t2" /> }

export const Phishing: Story = { render: () => <NumbersPage initialThread="t5" /> }

export const Calls: Story = { render: () => <NumbersPage initialTab="calls" /> }

export const Lines: Story = { render: () => <NumbersPage initialTab="lines" /> }
