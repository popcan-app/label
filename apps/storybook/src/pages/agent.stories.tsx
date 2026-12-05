import {
  AppIcon,
  BackendCard,
  Button,
  ChatComposer,
  ChatThread,
  Chip,
  DeviceCode,
  Field,
  IconButton,
  InspectorGroup,
  KeyValueList,
  KeyValueRow,
  ScrollArea,
  SegmentedControl,
  SegmentedControlItem,
  SettingsGroup,
  SettingsRow,
  SourceList,
  SourceListItem,
  StatusDot,
  Switch,
  Tag,
  Textarea,
  TokenList,
  type BackendStatus,
  type CapabilityDef,
  type ChatMessage,
  type TokenItem,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Bot,
  ChevronDown,
  Code,
  HardDrive,
  KeyRound,
  ListChecks,
  Lock,
  MessageSquare,
  Plus,
  SlidersHorizontal,
  Smartphone,
  Square,
  User,
} from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type AgentTab = "chats" | "conn" | "set"

const now = Date.UTC(2026, 11, 5, 14, 12, 0)
const minute = 60_000
const day = 86_400_000

const CHATS = [
  { id: "c1", title: "Find the cheapest milk this week", when: "14:10", device: "Phone 6.1″", live: true },
  { id: "c2", title: "Why did the parcels task fail?", when: "Yesterday", device: "Daily" },
  { id: "c3", title: "Write a skill to export FitTrail runs", when: "Dec 2", device: "Daily" },
  { id: "c4", title: "Clean up old screenshots on the tablet", when: "Nov 29", device: "Tablet 11″" },
] as const

const thread: ChatMessage[] = [
  {
    id: "1",
    role: "you",
    text: "Find the cheapest milk this week across Greenleaf and the market app, and add it to my list.",
  },
  {
    id: "2",
    role: "tool",
    tool: {
      name: "device.launch",
      status: "ok",
      summary: "Launched in 1.2 s",
      args: { app: "com.example.greenleaf" },
      defaultOpen: true,
    },
  },
  {
    id: "3",
    role: "tool",
    tool: { name: "ui.findAll", status: "ok", summary: "4 matches", args: { text: "Milk", within: "Offers" } },
  },
  {
    id: "4",
    role: "agent",
    text: "Greenleaf has **1 L milk for €0.99** with the dairy promo (until Sunday). The market app doesn't have a milk offer this week.",
  },
  {
    id: "5",
    role: "tool",
    tool: {
      name: "notewise.append",
      status: "ok",
      summary: "Added",
      args: { note: "Shopping", line: "Milk 1 L — Greenleaf, €0.99" },
    },
  },
  {
    id: "6",
    role: "agent",
    text: "Added it to your Shopping note. Want me to activate the dairy promo too?",
  },
]

interface Backend {
  id: string
  name: string
  via: string
  status: BackendStatus
  model?: string
  usage?: readonly [number, number]
  isDefault?: boolean
  local?: boolean
}

const BACKENDS: readonly Backend[] = [
  {
    id: "b1",
    name: "Claude",
    via: "Subscription sign-in",
    status: "connected",
    model: "claude-opus-5-5",
    usage: [3.2, 20],
    isDefault: true,
  },
  { id: "b2", name: "Codex", via: "Subscription sign-in", status: "signin" },
  {
    id: "b3",
    name: "Anthropic API",
    via: "API key from the vault",
    status: "connected",
    model: "claude-sonnet-5-5",
    usage: [0.4, 5],
  },
  { id: "b4", name: "Local model", via: "OpenAI-compatible at llm.example.test", status: "off", local: true },
]

const capabilities: CapabilityDef[] = [
  { id: "see", label: "see", group: "devices" },
  { id: "tap", label: "tap", group: "devices", risky: true },
  { id: "type", label: "type", group: "devices", risky: true },
]

const clients: TokenItem[] = [
  {
    id: "m1",
    name: "Claude Desktop",
    kind: "MCP client",
    capabilities: ["see", "tap", "type"],
    scope: "All devices",
    lastUsedAt: now - 2 * minute,
    expiresAt: null,
  },
  {
    id: "m2",
    name: "Laptop scripts",
    kind: "MCP client",
    capabilities: ["see"],
    scope: "Phone 6.1″",
    lastUsedAt: now - day,
    expiresAt: null,
  },
]

const LOCKED = `You are an agent that helps the owner manage their Android devices through Popcan.
Refuse requests that are clearly unlawful or harmful to others, such as sending spam, stealing money, taking over someone else's account or harassing people.
If you are not sure that what you are about to do is right, stop and ask the owner first.`

const RULES = `Answer in Russian, keep messages short.
Never spend more than €20 without asking me.
Prefer my aliases from Mail when a site asks for an email.
Don't touch the Bankly app unless I ask for it by name.`

const permissions: readonly { label: string; value: boolean | string }[] = [
  { label: "Use any installed app", value: true },
  { label: "Read the vault", value: "Bound entries only" },
  { label: "Spend money", value: "Never" },
  { label: "Install apps", value: false },
  { label: "Write skills and commit them", value: true },
]

const toolCallsValue = <span className="tabular-nums">3</span>
const costValue = <span className="tabular-nums">$0.08</span>
const chatIcon = <MessageSquare />
const liveDot = <StatusDot status="busy" label="Running" />
const botIcon = <Bot />
const serverIcon = <HardDrive />
const composerMeta = <span className="tabular-nums">$0.08 so far</span>
const composerContext = (
  <>
    <Chip onClick={fn()}>
      <Smartphone aria-hidden />
      <span className="min-w-0 truncate">Phone 6.1″</span>
      <ChevronDown aria-hidden />
    </Chip>
    <Chip onClick={fn()}>
      <Bot aria-hidden />
      <span className="min-w-0 truncate">Claude</span>
      <ChevronDown aria-hidden />
    </Chip>
  </>
)
const newTokenAction = (
  <Button size="sm" variant="flat" onClick={fn()}>
    <Plus aria-hidden />
    New token
  </Button>
)

function backendActions(b: Backend, signing: boolean, onSign: () => void): ReactNode {
  if (b.status === "connected") {
    return (
      <>
        <Button size="sm" onClick={fn()}>
          Test
        </Button>
        {b.isDefault ? null : (
          <Button size="sm" variant="ghost" onClick={fn()}>
            Make default
          </Button>
        )}
        <span className="flex-1" />
        <Button size="sm" variant="danger-ghost" onClick={fn()}>
          Disconnect
        </Button>
      </>
    )
  }
  if (b.status === "signin") {
    return signing ? undefined : (
      <Button size="sm" variant="primary" onClick={onSign}>
        Sign in
      </Button>
    )
  }
  return (
    <Button size="sm" onClick={fn()}>
      Set up
    </Button>
  )
}

function ChatInspector() {
  return (
    <>
      <InspectorGroup title="This chat">
        <KeyValueList>
          <KeyValueRow label="Device" value="Phone 6.1″" />
          <KeyValueRow label="Agent" value="Claude" />
          <KeyValueRow label="Tool calls" value={toolCallsValue} />
          <KeyValueRow label="Cost" value={costValue} />
        </KeyValueList>
      </InspectorGroup>
      <InspectorGroup title="Touched">
        <div className="flex min-w-0 flex-wrap gap-1.5">
          <Tag>
            <AppIcon name="Greenleaf Market" color="green" size="sm" />
            <span className="min-w-0 truncate">Greenleaf</span>
          </Tag>
          <Tag>
            <AppIcon name="Notewise" color="yellow" size="sm" />
            <span className="min-w-0 truncate">Notewise</span>
          </Tag>
          <Tag>
            <KeyRound aria-hidden />
            <span className="min-w-0 truncate font-mono">greenleaf-login</span>
          </Tag>
        </div>
      </InspectorGroup>
      <InspectorGroup title="Control">
        <div className="flex min-w-0 flex-wrap gap-2">
          <Button onClick={fn()}>
            <User aria-hidden />
            Take over
          </Button>
          <Button variant="danger-ghost" onClick={fn()}>
            <Square aria-hidden />
            Stop
          </Button>
        </div>
      </InspectorGroup>
      <InspectorGroup title="Save as">
        <div className="flex min-w-0 flex-wrap gap-2">
          <Button onClick={fn()}>
            <Code aria-hidden />
            Skill
          </Button>
          <Button onClick={fn()}>
            <ListChecks aria-hidden />
            Task
          </Button>
        </div>
      </InspectorGroup>
    </>
  )
}

function Chats() {
  const [chat, setChat] = useState("c1")
  const [messages, setMessages] = useState<readonly ChatMessage[]>(thread)
  return (
    <div className="grid h-full min-h-0 grid-cols-[minmax(0,16.25rem)_minmax(0,1fr)]">
      <div className="flex min-h-0 min-w-0 flex-col border-e border-border bg-background">
        <div className="flex min-h-9.5 min-w-0 items-center gap-2 border-b border-border px-3 py-1.5">
          <h2 className="min-w-0 flex-1 truncate text-xs font-semibold">Chats</h2>
          <IconButton label="New chat" size="sm" onClick={fn()}>
            <Plus aria-hidden />
          </IconButton>
        </div>
        <ScrollArea label="Chats" className="min-h-0 flex-1">
          <div className="p-1.5">
            <SourceList label="Chats">
              {CHATS.map((c) => (
                <SourceListItem
                  key={c.id}
                  size="lg"
                  iconTone="agent"
                  icon={chatIcon}
                  label={c.title}
                  description={`${c.device} · ${c.when}`}
                  selected={c.id === chat}
                  badge={"live" in c ? liveDot : undefined}
                  onClick={() => setChat(c.id)}
                />
              ))}
            </SourceList>
          </div>
        </ScrollArea>
      </div>
      <div className="flex min-h-0 min-w-0 flex-col">
        <ChatThread className="min-h-0 flex-1" messages={messages} typing agentLabel="Claude" />
        <div className="px-4.5 pb-3.5">
          <ChatComposer
            placeholder="Ask the agent to do something on a device"
            context={composerContext}
            meta={composerMeta}
            onSend={(text) => setMessages([...messages, { id: String(messages.length + 1), role: "you", text }])}
          />
        </div>
      </div>
    </div>
  )
}

function ConnectionsView({ signing: initialSigning = false }: { signing?: boolean }) {
  const [signing, setSigning] = useState(initialSigning)
  return (
    <ScrollArea label="Connections" className="h-full min-h-0">
      <div className="grid min-w-0 gap-3.5 px-4.5 py-4">
        <p className="max-w-[64ch] text-sm leading-normal text-muted-foreground">
          The built-in agent runs in its own container on your server. Connect the models it may use; the default
          handles chats and AI tasks.
        </p>
        <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(100%,16.25rem),1fr))] gap-2.5">
          {BACKENDS.map((b) => {
            const status = b.status === "signin" && signing ? "signing" : b.status
            return (
              <BackendCard
                key={b.id}
                name={b.name}
                via={b.via}
                status={status}
                icon={b.local ? serverIcon : botIcon}
                isDefault={b.isDefault}
                model={b.model}
                usage={
                  b.usage
                    ? {
                        value: b.usage[0],
                        max: b.usage[1],
                        label: "This month",
                        valueText: `$${b.usage[0].toFixed(2)} of $${b.usage[1]}`,
                      }
                    : undefined
                }
                note={
                  b.status === "signin" && !signing
                    ? "Sign in with your subscription. Popcan never sees your password."
                    : b.status === "off"
                      ? "Point it at any OpenAI-compatible server on your network."
                      : undefined
                }
                actions={backendActions(b, signing, () => setSigning(true))}
              >
                {status === "signing" ? (
                  <DeviceCode
                    userCode="WDJB-MJHT"
                    verificationUrl="https://login.example.com/device"
                    now={now}
                    expiresAt={now + 872_000}
                    onCopy={fn()}
                    onCancel={() => setSigning(false)}
                  />
                ) : null}
              </BackendCard>
            )
          })}
        </div>
        <TokenList
          className="mt-2"
          layout="table"
          title="MCP clients"
          tokens={clients}
          capabilities={capabilities}
          now={now}
          onRevoke={fn()}
        />
      </div>
    </ScrollArea>
  )
}

function SettingsView() {
  const [rules, setRules] = useState(RULES)
  const count = rules.split("\n").filter((l) => l.trim()).length
  const rulesHelp = useMemo(
    () => (
      <span className="flex min-w-0 flex-wrap items-center gap-1.5 text-2xs">
        <span className="tabular-nums">{count} rules · one per line</span>
        <span className="flex-1" />
        <span>Skills and tasks can add their own rules on top.</span>
      </span>
    ),
    [count],
  )
  return (
    <ScrollArea label="Agent settings" className="h-full min-h-0">
      <div className="grid max-w-180 min-w-0 gap-5 px-4.5 py-4">
        <section aria-labelledby="prompt-rules" className="grid min-w-0 gap-2.5">
          <h2 id="prompt-rules" className="mx-1 text-2xs font-semibold text-muted-foreground">
            Prompt rules
          </h2>
          <div
            data-slot="prompt-rule"
            data-locked=""
            className="squircle grid min-w-0 gap-2.5 rounded-2xl bg-muted/40 px-3.5 py-3 shadow-raise"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden
                className="squircle grid size-7.5 shrink-0 place-items-center rounded-lg bg-selected text-muted-foreground [&_svg]:size-3.5"
              >
                <Lock />
              </span>
              <div className="grid min-w-0 flex-1">
                <span className="truncate text-sm font-semibold">Popcan rules</span>
                <span className="truncate text-2xs text-muted-foreground">
                  Always first. Set by Popcan, can't be changed.
                </span>
              </div>
            </div>
            <pre
              dir="auto"
              className="min-w-0 rounded-lg bg-hover px-3 py-2.5 font-sans text-xs leading-relaxed whitespace-pre-wrap text-foreground/80 [overflow-wrap:anywhere] select-text"
            >
              {LOCKED}
            </pre>
          </div>
          <div
            data-slot="prompt-rule"
            className="squircle grid min-w-0 gap-2.5 rounded-2xl bg-surface px-3.5 py-3 shadow-raise"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden
                className="squircle grid size-7.5 shrink-0 place-items-center rounded-lg bg-agent-soft text-agent [&_svg]:size-3.5"
              >
                <SlidersHorizontal />
              </span>
              <div className="grid min-w-0 flex-1">
                <span className="truncate text-sm font-semibold">Your rules</span>
                <span className="truncate text-2xs text-muted-foreground">
                  Added to every chat and AI task, after Popcan rules
                </span>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setRules("")}>
                Reset
              </Button>
            </div>
            <Field label="Your rules" hideLabel description={rulesHelp}>
              <Textarea
                rows={6}
                spellCheck
                value={rules}
                onChange={(e) => setRules(e.target.value)}
                className="min-h-30 text-xs leading-relaxed"
              />
            </Field>
          </div>
        </section>
        <SettingsGroup title="Container">
          <SettingsRow label="Status">
            <Tag tone="ok">Running</Tag>
          </SettingsRow>
          <SettingsRow label="Image">
            <span className="truncate font-mono text-sm">agent:2026.12</span>
          </SettingsRow>
          <SettingsRow label="Network">
            <span className="truncate text-sm">Internal only</span>
          </SettingsRow>
        </SettingsGroup>
        <SettingsGroup title="What it may do">
          {permissions.map((p) => (
            <SettingsRow key={p.label} label={p.label}>
              {typeof p.value === "boolean" ? (
                <Switch aria-label={p.label} defaultChecked={p.value} onCheckedChange={fn()} />
              ) : (
                <span className="truncate text-sm text-muted-foreground">{p.value}</span>
              )}
            </SettingsRow>
          ))}
        </SettingsGroup>
        <SettingsGroup title="Risky steps">
          <SettingsRow label="Ask me">
            <SegmentedControl aria-label="Ask me" defaultValue="inbox" onValueChange={fn()}>
              <SegmentedControlItem value="inbox">In Inbox</SegmentedControlItem>
              <SegmentedControlItem value="push">Push</SegmentedControlItem>
              <SegmentedControlItem value="never">Block</SegmentedControlItem>
            </SegmentedControl>
          </SettingsRow>
          <SettingsRow label="Approvals expire after">
            <span className="text-sm tabular-nums">10 min</span>
          </SettingsRow>
        </SettingsGroup>
        <SettingsGroup title="Budget">
          <SettingsRow label="Per day">
            <span className="text-sm tabular-nums">$2.00</span>
          </SettingsRow>
          <SettingsRow label="Per month">
            <span className="text-sm tabular-nums">$25.00</span>
          </SettingsRow>
          <SettingsRow label="When reached">
            <span className="truncate text-sm">Pause AI tasks</span>
          </SettingsRow>
        </SettingsGroup>
      </div>
    </ScrollArea>
  )
}

const chatInspector = <ChatInspector />

function AgentPage({ initialTab = "chats", signing = false }: { initialTab?: AgentTab; signing?: boolean }) {
  const [tab, setTab] = useState<AgentTab>(initialTab)
  const tabs = useMemo(
    () => (
      <SegmentedControl aria-label="Agent view" value={tab} onValueChange={(v) => setTab(v as AgentTab)}>
        <SegmentedControlItem value="chats">Chats</SegmentedControlItem>
        <SegmentedControlItem value="conn">Connections</SegmentedControlItem>
        <SegmentedControlItem value="set">Settings</SegmentedControlItem>
      </SegmentedControl>
    ),
    [tab],
  )
  return (
    <PageShell
      section="agent"
      title="Agent"
      subtitle="Built-in agent on this server"
      tabs={tabs}
      inspector={tab === "chats" ? chatInspector : undefined}
      inspectorLabel={tab === "chats" ? "This chat" : undefined}
      status="Agent container running · Claude default"
      actions={tab === "conn" ? newTokenAction : undefined}
    >
      {tab === "chats" ? <Chats /> : tab === "conn" ? <ConnectionsView signing={signing} /> : <SettingsView />}
    </PageShell>
  )
}

const meta = {
  title: "Pages/Agent",
  component: AgentPage,
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta<typeof AgentPage>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Connections: Story = { args: { initialTab: "conn" } }

export const SigningIn: Story = { args: { initialTab: "conn", signing: true } }

export const Settings: Story = { args: { initialTab: "set" } }
