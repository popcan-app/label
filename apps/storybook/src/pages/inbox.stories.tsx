import {
  AnsweredBanner,
  AppIcon,
  ApprovalCard,
  Button,
  Empty,
  IconButton,
  NotificationRow,
  OptionPrompt,
  ReplyComposer,
  ScrollArea,
  SegmentedControl,
  SegmentedControlItem,
  type NotificationLevel,
  type PromptAnswer,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Activity, Bell, BellOff, Check, CheckCheck, Landmark, MessageCircle, Package, Settings } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Filter = "all" | "reply" | "app" | "agent"
type Kind = "approval" | "prompt" | "info"

interface Note {
  id: string
  from: "app" | "agent"
  sender: string
  task?: string
  kind?: Kind
  title: string
  text: string
  when: string
  day: "Today" | "Yesterday"
  unread: boolean
  device: string
  icon?: ReactNode
  reply?: boolean
  thread?: readonly (readonly [string, string])[]
  options?: readonly string[]
  actions?: readonly string[]
}

const now = Date.UTC(2026, 11, 5, 14, 12, 0)

const bellIcon = <Bell />

const approvalDetails = (
  <pre className="min-w-0 overflow-x-auto rounded-md bg-muted px-2.5 py-2 font-mono text-xs">
    {'{ "app": "net.example.parcelo", "action": "tap", "target": "Pay €2.50" }'}
  </pre>
)

const NOTES: readonly Note[] = [
  {
    id: "n1",
    from: "agent",
    sender: "Built-in agent",
    task: "Track parcels and remind me",
    kind: "approval",
    title: "Allow a payment step?",
    text: "Parcelo asks for a €2.50 fee to redirect parcel EX-2041 to a locker. The agent stopped and needs your answer.",
    when: "14:12",
    day: "Today",
    unread: true,
    device: "Daily",
  },
  {
    id: "n2",
    from: "app",
    sender: "Chatterly",
    title: "Mira",
    text: "Are we still on for dinner tonight? I booked a table for 19:00 🙂",
    when: "14:05",
    day: "Today",
    unread: true,
    device: "Pixel-ish 6.1″",
    icon: <MessageCircle />,
    reply: true,
    thread: [
      ["Mira", "Hey! Long time no see"],
      ["You", "Let's fix that this week"],
      ["Mira", "Are we still on for dinner tonight? I booked a table for 19:00 🙂"],
    ],
  },
  {
    id: "n3",
    from: "agent",
    sender: "Claude via MCP",
    task: "Greenleaf: activate promos",
    kind: "prompt",
    title: "Which coupon code should I use?",
    text: "One promotion needs a code. I found two in your notes.",
    when: "14:03",
    day: "Today",
    unread: true,
    device: "Pixel-ish 6.1″",
    options: ["SPRING24", "BREAD20", "Skip this promo"],
  },
  {
    id: "n4",
    from: "app",
    sender: "Parcelo",
    title: "Parcel EX-2041 arrives today",
    text: "Delivery window 16:00–18:00. Track it in the app.",
    when: "13:40",
    day: "Today",
    unread: false,
    device: "Daily",
    icon: <Package />,
    actions: ["Track", "Change delivery"],
  },
  {
    id: "n5",
    from: "agent",
    sender: "Built-in agent",
    task: "Weekly Notewise digest",
    kind: "info",
    title: "Digest saved to Notewise",
    text: "12 notes from this week summarised into ‘Digest 49’.",
    when: "09:02",
    day: "Today",
    unread: false,
    device: "Tablet 11″",
  },
  {
    id: "n6",
    from: "app",
    sender: "Bankly",
    title: "Card payment €42.10",
    text: "Greenleaf Market · Main St store",
    when: "18:22",
    day: "Yesterday",
    unread: false,
    device: "Daily",
    icon: <Landmark />,
    actions: ["Not me?"],
  },
  {
    id: "n7",
    from: "app",
    sender: "FitTrail",
    title: "New personal best!",
    text: "You ran 5 km in 26:40. That's 38 s faster than last month.",
    when: "19:31",
    day: "Yesterday",
    unread: false,
    device: "Daily",
    icon: <Activity />,
  },
  {
    id: "n8",
    from: "app",
    sender: "Chatterly",
    title: "Group: Example Book Club ‎‏— a group name that is much too long to fit",
    text: "Sam: Chapter 7 is wild, no spoilers please",
    when: "21:10",
    day: "Yesterday",
    unread: false,
    device: "Pixel-ish 6.1″",
    icon: <MessageCircle />,
    reply: true,
    thread: [["Sam", "Chapter 7 is wild, no spoilers please"]],
  },
]

const filters: readonly { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "reply", label: "Needs you" },
  { value: "app", label: "Apps" },
  { value: "agent", label: "Agents" },
]

function levelOf(note: Note): { level: NotificationLevel; label: string } | undefined {
  if (note.kind === "approval") return { level: "urgent", label: "Needs approval" }
  if (note.kind === "prompt") return { level: "attention", label: "Asks you" }
  if (note.reply) return { level: "attention", label: "Reply" }
  return undefined
}

function Thread({ messages, sent }: { messages: readonly (readonly [string, string])[]; sent?: string }) {
  const all = messages.map(([who, body], index) => ({ id: `m${index}`, who, body }))
  if (sent) all.push({ id: "sent", who: "You · via Popcan", body: sent })
  return (
    <div data-slot="notification-thread" className="grid min-w-0 gap-2">
      {all.map(({ id, who, body }) => {
        const mine = who.startsWith("You")
        return (
          <div
            key={id}
            className={
              mine
                ? "grid max-w-[85%] min-w-0 justify-items-end gap-0.5 justify-self-end"
                : "grid max-w-[85%] min-w-0 gap-0.5 justify-self-start"
            }
          >
            <span className="truncate text-2xs text-muted-foreground" dir="auto">
              {who}
            </span>
            <p
              dir="auto"
              className={
                mine
                  ? "min-w-0 rounded-2xl rounded-ee-sm bg-primary px-3 py-2 text-sm text-primary-foreground [overflow-wrap:anywhere]"
                  : "min-w-0 rounded-2xl rounded-es-sm bg-muted px-3 py-2 text-sm [overflow-wrap:anywhere]"
              }
            >
              {body}
            </p>
          </div>
        )
      })}
    </div>
  )
}

function Detail({
  note,
  answer,
  onAnswer,
  onDone,
}: {
  note: Note | undefined
  answer: string | undefined
  onAnswer: (value: string) => void
  onDone: () => void
}) {
  if (!note) return <Empty icon={bellIcon} title="Nothing selected" description="Pick a notification." />
  const meta =
    note.from === "app"
      ? `${note.sender} · ${note.device} · ${note.day} ${note.when}`
      : `${note.sender} · ${note.task ?? ""} · ${note.device} · ${note.day} ${note.when}`
  let body: ReactNode = (
    <p dir="auto" className="min-w-0 text-sm leading-relaxed [overflow-wrap:anywhere]">
      {note.text}
    </p>
  )
  if (note.kind === "approval") {
    body = answer ? (
      <AnsweredBanner
        outcome={answer === "allow" ? "allowed" : "denied"}
        who="You"
        answer={answer === "allow" ? "once" : undefined}
        at={now}
        timeZone="UTC"
        detail={answer === "allow" ? "The agent continued." : "The agent skipped this step."}
      />
    ) : (
      <ApprovalCard
        title={note.title}
        description={note.text}
        requester={note.sender}
        task={note.task}
        device={note.device}
        risk="high"
        riskLabel="Payment"
        details={approvalDetails}
        now={now}
        expiresAt={now + 581_000}
        footnote="Model output never approves itself"
        onAllow={() => onAnswer("allow")}
        onDeny={() => onAnswer("deny")}
      />
    )
  }
  if (note.kind === "prompt") {
    body = (
      <>
        {body}
        {answer ? (
          <AnsweredBanner outcome="answered" who="You" verb="chose" answer={answer} at={now} timeZone="UTC" />
        ) : (
          <OptionPrompt
            label={note.title}
            options={(note.options ?? []).map((o) => ({ value: o, label: o, mono: !o.startsWith("Skip") }))}
            onSubmit={(a: PromptAnswer) => onAnswer(a.kind === "option" ? a.value : a.text)}
          />
        )}
      </>
    )
  }
  if (note.reply) {
    body = (
      <>
        <Thread messages={note.thread ?? []} sent={answer} />
        <ReplyComposer
          label="Reply"
          placeholder={`Reply as you through ${note.sender}`}
          note={`Sent with the notification's reply action on ${note.device}.`}
          onSend={onAnswer}
        />
      </>
    )
  }
  return (
    <div className="grid max-w-3xl min-w-0 gap-4 p-5">
      <header className="flex min-w-0 items-start gap-3">
        <AppIcon name={note.sender} size="md" tone={note.from === "agent" ? "agent-solid" : undefined} />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <h2 dir="auto" className="text-lg font-semibold [overflow-wrap:anywhere]">
            {note.title}
          </h2>
          <p dir="auto" className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]">
            {meta}
          </p>
        </div>
        <IconButton label="Mute this sender" onClick={fn()}>
          <BellOff aria-hidden />
        </IconButton>
        <IconButton label="Mark as done" onClick={onDone}>
          <Check aria-hidden />
        </IconButton>
      </header>
      {body}
      {note.actions ? (
        <div className="flex min-w-0 flex-wrap gap-2">
          {note.actions.map((a) => (
            <Button key={a} className="max-w-full" onClick={fn()}>
              <span className="truncate">{a}</span>
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function InboxPage({ initial = "n1", notes = NOTES }: { initial?: string; notes?: readonly Note[] }) {
  const [filter, setFilter] = useState<Filter>("all")
  const [items, setItems] = useState<readonly Note[]>(notes)
  const [selected, setSelected] = useState<string | undefined>(initial)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [read, setRead] = useState<ReadonlySet<string>>(() => new Set())
  const isUnread = (n: Note) => n.unread && !read.has(n.id)
  const needsYou = (n: Note) => (n.kind === "approval" || n.kind === "prompt" || n.reply === true) && !answers[n.id]
  const listed = items.filter((n) => filter === "all" || (filter === "reply" ? needsYou(n) : n.from === filter))
  const current = items.find((n) => n.id === selected)
  const markDone = () => {
    if (!current) return
    const index = listed.findIndex((n) => n.id === current.id)
    const rest = listed.filter((n) => n.id !== current.id)
    setItems(items.filter((n) => n.id !== current.id))
    setSelected((rest[index] ?? rest[index - 1])?.id)
  }
  const tabs = useMemo(
    () => (
      <SegmentedControl aria-label="Filter" value={filter} onValueChange={(v) => setFilter(v as Filter)}>
        {filters.map((f) => (
          <SegmentedControlItem key={f.value} value={f.value}>
            {f.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    ),
    [filter],
  )
  const actions = (
    <>
      <IconButton label="Mark all as read" onClick={() => setRead(new Set(items.map((n) => n.id)))}>
        <CheckCheck aria-hidden />
      </IconButton>
      <IconButton label="Notification settings" onClick={fn()}>
        <Settings aria-hidden />
      </IconButton>
    </>
  )
  const needCount = items.filter(needsYou).length
  const unreadCount = items.filter(isUnread).length
  const status = useMemo(
    () => (
      <span className="tabular-nums">
        {needCount} need you · {unreadCount} unread
      </span>
    ),
    [needCount, unreadCount],
  )
  return (
    <PageShell section="inbox" title="Inbox" subtitle="Apps and agents" tabs={tabs} actions={actions} status={status}>
      <div className="grid h-full min-h-0 grid-cols-[minmax(0,22.5rem)_minmax(0,1fr)]">
        <ScrollArea label="Notifications" className="min-h-0 border-e border-border bg-sidebar">
          {listed.length === 0 ? (
            <Empty icon={bellIcon} title="All caught up" description="Notifications from apps and agents land here." />
          ) : (
            <div className="grid min-w-0 gap-1 p-2">
              {(["Today", "Yesterday"] as const).map((day) => {
                const group = listed.filter((n) => n.day === day)
                if (group.length === 0) return null
                return (
                  <section key={day} aria-label={day} className="grid min-w-0 gap-0.5">
                    <h2 className="px-2 pt-2 pb-1 text-2xs font-semibold text-muted-foreground uppercase">{day}</h2>
                    {group.map((n) => {
                      const level = needsYou(n) ? levelOf(n) : undefined
                      return (
                        <NotificationRow
                          key={n.id}
                          title={n.title}
                          body={n.text}
                          time={n.when}
                          source={n.from}
                          sender={`${n.sender} · ${n.device}`}
                          icon={n.icon}
                          level={level?.level}
                          levelLabel={level?.label}
                          unread={isUnread(n)}
                          selected={n.id === selected}
                          onSelect={() => {
                            setSelected(n.id)
                            setRead(new Set(read).add(n.id))
                          }}
                        />
                      )
                    })}
                  </section>
                )
              })}
            </div>
          )}
        </ScrollArea>
        <ScrollArea label="Notification" className="min-h-0">
          <Detail
            key={current?.id}
            note={current}
            answer={current ? answers[current.id] : undefined}
            onAnswer={(value) => {
              if (current) setAnswers({ ...answers, [current.id]: value })
            }}
            onDone={markDone}
          />
        </ScrollArea>
      </div>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Inbox",
  component: InboxPage,
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta<typeof InboxPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Reply: Story = { args: { initial: "n2" } }

export const AgentQuestion: Story = { args: { initial: "n3" } }

export const AllCaughtUp: Story = { args: { notes: [], initial: undefined } }
