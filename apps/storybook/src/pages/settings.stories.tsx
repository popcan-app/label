import { sampleCleanupItems } from "@popcan/storybook-kit"
import {
  A11yModeBadge,
  AppearancePanel,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
  InlineConfirm,
  Panel,
  PasskeyList,
  SettingsAction,
  SettingsIcon,
  SettingsNote,
  SegmentedControl,
  SegmentedControlItem,
  SettingsGroup,
  SettingsLayout,
  SettingsRow,
  SettingsSelect,
  Slider,
  SpendBreakdown,
  StorageCleanup,
  Switch,
  Tag,
  TokenList,
  VoiceControl,
  type AppearancePanelProps,
  type CapabilityDef,
  type PasskeyItem,
  type SettingsSectionItem,
  type TokenItem,
  type SpendItem,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Accessibility as AccessibilityIcon,
  ArrowRightLeft,
  Bell,
  Bot,
  Box,
  Check,
  ChevronRight,
  Copy,
  Download,
  Eye,
  Globe,
  HardDrive,
  HardDriveDownload,
  History,
  KeyRound,
  Link,
  Mail,
  MessageCircle,
  Mic,
  Plug,
  Plus,
  RefreshCw,
  RotateCw,
  Search,
  Settings,
  Shield,
  Smartphone,
  Trash2,
  TriangleAlert,
  Wand,
  Webhook,
} from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

const now = Date.UTC(2026, 11, 4, 14, 30)
const hour = 3_600_000
const day = 24 * hour

type CategoryId =
  | "general"
  | "appearance"
  | "accessibility"
  | "voice"
  | "security"
  | "access"
  | "nodes"
  | "network"
  | "notify"
  | "storage"
  | "privacy"
  | "integrations"
  | "updates"
  | "danger"
  | "about"

interface Category extends SettingsSectionItem {
  id: CategoryId
  keywords: string
  intro?: string
}

const categories: Category[] = [
  { id: "general", label: "General", icon: <Settings />, keywords: "name language time zone date week" },
  {
    id: "appearance",
    label: "Appearance",
    icon: <Wand />,
    keywords: "look theme dark light color glass blur corners motion tilt spring sidebar",
    intro: "Saved in this browser. Other browsers keep their own.",
  },
  {
    id: "accessibility",
    label: "Accessibility",
    icon: <AccessibilityIcon />,
    keywords:
      "accessibility screen reader keyboard switch eye tracking contrast text size density motion messages gestures",
    intro: "Make the panel easier to see and to use with a keyboard, screen reader, switch, eye tracker or voice.",
  },
  {
    id: "voice",
    label: "Voice",
    icon: <Mic />,
    keywords: "voice speech microphone dictation talk speak read aloud stt tts whisper",
    intro: "Speech to text and spoken replies for the whole panel, through a speech server you choose.",
  },
  {
    id: "security",
    label: "Sign-in and security",
    icon: <Shield />,
    keywords: "passkey password session recovery 2fa",
  },
  {
    id: "access",
    label: "API and MCP access",
    icon: <Plug />,
    keywords: "token mcp oauth client api capability",
    intro:
      "Clients reach your devices only with the capabilities you grant. Tokens expire and can be revoked at any time.",
  },
  { id: "nodes", label: "Servers and nodes", icon: <HardDrive />, keywords: "server node pair cluster" },
  { id: "network", label: "Network and domain", icon: <Globe />, keywords: "domain tls certificate tunnel url egress" },
  { id: "notify", label: "Notifications", icon: <Bell />, keywords: "push email quiet hours digest" },
  {
    id: "storage",
    label: "Storage and retention",
    icon: <Box />,
    keywords: "disk retention recordings logs traffic cleanup",
  },
  { id: "privacy", label: "Privacy and logs", icon: <Eye />, keywords: "audit log telemetry crash privacy" },
  { id: "integrations", label: "Integrations", icon: <Link />, keywords: "git github webhook calendar ics export" },
  { id: "updates", label: "Updates", icon: <RefreshCw />, keywords: "version update channel image" },
  {
    id: "danger",
    label: "Export and reset",
    icon: <TriangleAlert />,
    iconTone: "danger",
    keywords: "export delete reset danger",
  },
  { id: "about", label: "About", icon: <Box />, keywords: "version licence about" },
]

const elsewhere = [
  { id: "agent", label: "Agent and models", icon: <Bot /> },
  { id: "backups", label: "Backups", icon: <HardDriveDownload /> },
  { id: "vault", label: "Stash", icon: <KeyRound /> },
]

const passkeys: PasskeyItem[] = [
  { id: "p1", name: "MacBook Touch ID", createdAt: Date.UTC(2026, 10, 2), lastUsedAt: now - hour / 4, current: true },
  {
    id: "p2",
    name: "Phone passkey",
    createdAt: Date.UTC(2026, 10, 2),
    lastUsedAt: now - 26 * hour,
    icon: <Smartphone />,
  },
]

const passkeyText = {
  remove: "Revoke",
  removeQuestion: (name: string) => `Revoke ${name}? It stops working at once.`,
}

const capabilities: CapabilityDef[] = [
  { id: "devices.use", label: "Use devices", group: "devices", risky: true },
  { id: "vault.bound", label: "Read vault entries bound to it", group: "vault", risky: true },
  { id: "skills.run", label: "Run skills", group: "studio" },
  { id: "widgets.read", label: "Read widgets", group: "studio" },
  { id: "backups.read", label: "Read backups", group: "studio" },
]

const mcpClients: TokenItem[] = [
  {
    id: "m1",
    name: "Claude Desktop",
    kind: "MCP client",
    capabilities: ["devices.use", "vault.bound"],
    lastUsedAt: now - 2 * hour,
    expiresAt: now + 21 * day,
  },
  {
    id: "m2",
    name: "Code editor",
    kind: "MCP client",
    capabilities: ["skills.run"],
    lastUsedAt: now - day,
    expiresAt: now + 3 * day,
  },
]

const tokens: TokenItem[] = [
  {
    id: "t1",
    name: "home-automation",
    hint: "pk_…7f3a",
    capabilities: ["widgets.read"],
    lastUsedAt: now - 28 * 60_000,
    expiresAt: now + 21 * day,
  },
  {
    id: "t2",
    name: "backup-check",
    hint: "pk_…c19e",
    capabilities: ["backups.read"],
    lastUsedAt: null,
    expiresAt: null,
  },
]

const storageCap = 512
const store: readonly SpendItem[] = [
  { id: "recordings", label: "Recordings", value: 96, tone: "primary" },
  { id: "images", label: "Device images", value: 142, tone: "agent" },
  { id: "backups", label: "Backups", value: 118, tone: "ok" },
  { id: "traffic", label: "Traffic and logs", value: 31, tone: "warn" },
  { id: "artifacts", label: "Skill artifacts", value: 12, tone: "danger" },
]
const storageTotal = store.reduce((sum, part) => sum + part.value, 0)
const gigabytes = (value: number) => `${value} GB`
const storageSummary = (
  <p className="flex min-w-0 flex-wrap items-baseline gap-x-2">
    <b className="text-2xl font-semibold tracking-tight tabular-nums">{storageTotal} GB</b>
    <span className="min-w-0 text-sm text-muted-foreground tabular-nums">of {storageCap} GB on lab.example.net</span>
  </p>
)

function Seg({ label, value, options }: { label: string; value: string; options: readonly [string, string][] }) {
  return (
    <SegmentedControl aria-label={label} defaultValue={value} onValueChange={fn()}>
      {options.map(([id, text]) => (
        <SegmentedControlItem key={id} value={id}>
          {text}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}

function Toggle({ label, on }: { label: string; on: boolean }) {
  return <Switch aria-label={label} defaultChecked={on} onCheckedChange={fn()} />
}

function Revoke({ name }: { name: string }) {
  return (
    <InlineConfirm
      label="Revoke"
      question={`Revoke ${name}? It stops working at once.`}
      confirmLabel="Revoke"
      onConfirm={fn()}
    />
  )
}

function Mono({ children }: { children: ReactNode }) {
  return <code className="min-w-0 font-mono text-xs [overflow-wrap:anywhere]">{children}</code>
}

function Muted({ children }: { children: ReactNode }) {
  return <span className="min-w-0 text-sm text-muted-foreground">{children}</span>
}

function Intro({ children }: { children: ReactNode }) {
  return <p className="min-w-0 text-sm text-muted-foreground">{children}</p>
}

const addIcon = <Plus aria-hidden />
const shieldIcon = <Shield />
const searchIcon = <Search aria-hidden />
const icons = {
  globe: <Globe />,
  smartphone: <Smartphone />,
  hardDrive: <HardDrive />,
  mail: <Mail />,
  messageCircle: <MessageCircle />,
  history: <History />,
  webhook: <Webhook />,
  check: <Check />,
  bot: <Bot />,
}

const ownerEmail = <Mono>owner@example.com</Mono>
const auditDescription = <span className="tabular-nums">41,208 entries · kept 1 year</span>
const webhookLabel = <span className="font-mono text-xs">https://hooks.example.net/popcan</span>
const updateDescription = <span className="tabular-nums">2026.12.1 · checked 06:00</span>
const pageStatus = <span className="tabular-nums">{categories.length} sections · saved automatically</span>
const signOutAction = (
  <Button size="sm" variant="ghost" onClick={fn()}>
    Sign out everywhere else
  </Button>
)

const thisBrowserDescription = (
  <span className="inline-flex min-w-0 flex-wrap items-center gap-1">
    <Tag size="sm" tone="ok">
      Current
    </Tag>
    Berlin area · now
  </span>
)

const primaryNodeDescription = (
  <span className="inline-flex min-w-0 flex-wrap items-center gap-1 tabular-nums">
    <Tag size="sm">Primary</Tag>2 devices · agent · up 21 d
  </span>
)

const homeBoxDescription = (
  <span className="inline-flex min-w-0 flex-wrap items-center gap-1 tabular-nums">
    <Tag size="sm">Node</Tag>1 device · up 4 d ·
    <Tag size="sm" tone="warn">
      Disk 79%
    </Tag>
  </span>
)

function General() {
  return (
    <>
      <SettingsGroup title="This server">
        <SettingsRow label="Name" description="Shown in the sidebar and in notifications">
          <Input aria-label="Server name" defaultValue="Home lab" className="w-50 max-w-full" />
        </SettingsRow>
        <SettingsRow label="Owner" description="How agents address you">
          <Input aria-label="Owner name" defaultValue="Alex" className="w-50 max-w-full" />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Region">
        <SettingsRow label="Language">
          <SettingsSelect
            label="Language"
            defaultValue="English"
            options={["English", "Deutsch", "Español", "Français", "Русский"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Time zone" description="Tasks and calendars use it">
          <SettingsSelect
            label="Time zone"
            defaultValue="Europe/Berlin"
            options={["Europe/Berlin", "Europe/London", "America/New_York", "Asia/Tokyo"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Week starts on">
          <Seg
            label="Week starts on"
            value="mon"
            options={[
              ["mon", "Monday"],
              ["sun", "Sunday"],
            ]}
          />
        </SettingsRow>
        <SettingsRow label="Time format">
          <Seg
            label="Time format"
            value="24"
            options={[
              ["24", "24-hour"],
              ["12", "12-hour"],
            ]}
          />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Behaviour">
        <SettingsRow label="Open on start">
          <SettingsSelect
            label="Open on start"
            defaultValue="Overview"
            options={["Overview", "Devices", "Inbox", "Last page"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Keyboard shortcuts" description="Press ? anywhere to see them">
          <Toggle label="Keyboard shortcuts" on />
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

interface Tune {
  id: string
  label: string
  min: number
  max: number
  step: number
  value: number
  unit: string
}

const tunes: Record<"glass" | "shape" | "motion", Tune[]> = {
  glass: [
    { id: "blur", label: "Glass blur", min: 0, max: 40, step: 1, value: 28, unit: "px" },
    { id: "frost", label: "Glass opacity", min: 30, max: 100, step: 1, value: 90, unit: "%" },
  ],
  shape: [
    { id: "kk", label: "Control corners", min: 1, max: 4, step: 0.1, value: 2, unit: "" },
    { id: "kc", label: "Group corners", min: 1, max: 4, step: 0.1, value: 1, unit: "" },
  ],
  motion: [
    { id: "tilt", label: "Tilt", min: 0, max: 10, step: 0.5, value: 3, unit: "°" },
    { id: "depth", label: "Press scale", min: 0.9, max: 1, step: 0.01, value: 0.96, unit: "" },
    { id: "lift", label: "Lift", min: 0, max: 4, step: 0.5, value: 1, unit: "px" },
    { id: "stiff", label: "Spring stiffness", min: 120, max: 1000, step: 10, value: 560, unit: "" },
    { id: "damp", label: "Damping", min: 8, max: 60, step: 1, value: 32, unit: "" },
  ],
}

function tuneText(tune: Tune, value: number) {
  const digits = tune.step < 0.1 ? 2 : tune.step < 1 ? 1 : 0
  return `${value.toFixed(digits)}${tune.unit}`
}

function TuneRow({ tune }: { tune: Tune }) {
  const [value, setValue] = useState(tune.value)
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-3 py-2">
      <span className="min-w-0 truncate text-sm leading-snug font-medium" title={tune.label}>
        {tune.label}
      </span>
      <output aria-hidden className="text-xs text-muted-foreground tabular-nums">
        {tuneText(tune, value)}
      </output>
      <Slider
        aria-label={tune.label}
        className="col-span-full"
        min={tune.min}
        max={tune.max}
        step={tune.step}
        value={[value]}
        onValueChange={([next]) => setValue(next ?? tune.value)}
        valueText={(next) => tuneText(tune, next)}
      />
    </div>
  )
}

function Appearance() {
  const [look, setLook] = useState<AppearancePanelProps["look"]>("milk")
  const [glass, setGlass] = useState(true)
  const [followSystem, setFollowSystem] = useState(true)
  return (
    <>
      <SettingsGroup title="Look">
        <AppearancePanel
          className="p-3"
          look={look}
          onLookChange={(next) => {
            setLook(next)
            setFollowSystem(false)
          }}
          followSystem={followSystem}
          onFollowSystemChange={setFollowSystem}
          followSystemLabel="Match the system"
          followSystemDescription="Milk in light mode, Ink in dark mode"
          lookLabel={null}
          looksLabel="Look"
        />
      </SettingsGroup>
      <SettingsGroup title="Glass">
        <SettingsRow label="Frosted glass" description="Sidebar and toolbars blur what is behind them">
          <Switch aria-label="Frosted glass" checked={glass} onCheckedChange={setGlass} />
        </SettingsRow>
        {tunes.glass.map((tune) => (
          <TuneRow key={tune.id} tune={tune} />
        ))}
      </SettingsGroup>
      <SettingsGroup title="Shape">
        {tunes.shape.map((tune) => (
          <TuneRow key={tune.id} tune={tune} />
        ))}
      </SettingsGroup>
      <SettingsGroup title="Press motion">
        {tunes.motion.map((tune) => (
          <TuneRow key={tune.id} tune={tune} />
        ))}
        <SettingsRow label="Reduced motion" description="Follows the system setting">
          <Muted>Off</Muted>
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Layout">
        <SettingsRow label="Sidebar width" description="Drag the sidebar edge, or double-click it to reset">
          <span className="text-sm tabular-nums">276 px</span>
        </SettingsRow>
      </SettingsGroup>
      <div className="flex min-w-0 flex-wrap gap-2">
        <Button size="sm" onClick={fn()}>
          Reset appearance
        </Button>
      </div>
    </>
  )
}

const releaseKeys = [
  { value: "ctrl-backquote", label: "Ctrl+`" },
  { value: "ctrl-bracket", label: "Ctrl+]" },
  { value: "ctrl-period", label: "Ctrl+." },
]

const toastTimes = [
  { value: "5", label: "5 seconds" },
  { value: "10", label: "10 seconds" },
  { value: "30", label: "30 seconds" },
  { value: "never", label: "Until you close them" },
]

function Accessibility() {
  const [mode, setMode] = useState(true)
  return (
    <>
      <SettingsGroup title="Accessibility mode">
        <SettingsRow
          label="Accessibility mode"
          description="Shows gesture buttons beside every phone screen. Apps on the phone may see that accessibility is on once the screen reader bridge arrives."
        >
          <span className="flex min-w-0 flex-wrap items-center justify-end gap-2">
            {mode && <A11yModeBadge />}
            <Switch aria-label="Accessibility mode" checked={mode} onCheckedChange={setMode} />
          </span>
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Display">
        <SettingsRow label="Size" description="Larger text and controls, for low vision, eye tracking and switches.">
          <Seg
            label="Size"
            value="large"
            options={[
              ["compact", "Compact"],
              ["comfortable", "Comfortable"],
              ["large", "Large"],
            ]}
          />
        </SettingsRow>
        <SettingsRow label="Contrast" description="Stronger text and borders.">
          <Seg
            label="Contrast"
            value="system"
            options={[
              ["system", "As the system"],
              ["more", "More"],
              ["standard", "Standard"],
            ]}
          />
        </SettingsRow>
        <SettingsRow label="Reduce motion" description="Turns off movement in the panel.">
          <Seg
            label="Reduce motion"
            value="system"
            options={[
              ["system", "As the system"],
              ["on", "On"],
              ["off", "Off"],
            ]}
          />
        </SettingsRow>
        <SettingsRow
          label="Full resolution"
          description="Shows the phone's screen at its own size, sharp under a screen magnifier. Uses more of the server and the network."
        >
          <Toggle label="Full resolution" on={false} />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Phone screen and keyboard">
        <SettingsRow
          label="Give the keyboard back"
          description="Leaves control of the phone and keeps focus on its screen. Escape stays the phone's Back."
        >
          <SettingsSelect
            label="Give the keyboard back"
            defaultValue="ctrl-backquote"
            options={releaseKeys}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow
          label="Send Tab to the phone"
          description="Tab and Shift+Tab then move inside the phone instead of leaving its screen. The key above still gives the keyboard back."
        >
          <Toggle label="Send Tab to the phone" on={false} />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Time">
        <SettingsRow
          label="Passing messages stay"
          description="How long a message that goes away by itself stays on screen."
        >
          <SettingsSelect
            label="Passing messages stay"
            defaultValue="never"
            options={toastTimes}
            onValueChange={fn()}
          />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Apps">
        <SettingsRow
          label="Apps that refuse accessibility"
          description="Package names, separated by commas. The screen reader bridge stays off in these apps. Empty by default."
        >
          <Input
            aria-label="Apps that refuse accessibility"
            defaultValue="app.northbank.mobile"
            className="w-60 max-w-full font-mono"
          />
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

function Voice() {
  const [talk, setTalk] = useState<"idle" | "listening">("idle")
  const [pause, setPause] = useState(700)
  return (
    <>
      <SettingsGroup title="Speech server">
        <SettingsRow
          label="Local voice"
          description="Runs a speech server in a container on this machine and downloads its models, about 1 GB. Audio stays here."
        >
          <span className="flex min-w-0 flex-wrap items-center justify-end gap-2">
            <Tag>Not installed</Tag>
            <Button size="sm" onClick={fn()}>
              Install local voice
            </Button>
          </span>
        </SettingsRow>
        <SettingsRow
          label="Cloud voice"
          description="Lets audio and text go to speech models outside this server and your network."
        >
          <Toggle label="Cloud voice" on={false} />
        </SettingsRow>
        <SettingsRow
          label="Address"
          description="Or the base address of your own OpenAI-compatible speech server, best on this machine or your network. What you say is sent there."
        >
          <Input aria-label="Address" defaultValue="http://speech.home.example:8000/v1" className="w-70 max-w-full" />
        </SettingsRow>
        <SettingsRow
          label="API key"
          description="Only when the server asks for one. Kept on this server and never shown again."
        >
          <span className="flex min-w-0 flex-wrap items-center justify-end gap-2">
            <Tag tone="ok">Saved</Tag>
            <Button size="sm" variant="ghost" onClick={fn()}>
              Remove
            </Button>
          </span>
        </SettingsRow>
        <SettingsRow label="Speech-to-text model">
          <SettingsSelect
            label="Speech-to-text model"
            defaultValue="whisper-small"
            options={["whisper-small", "whisper-large-v3-turbo", "parakeet-tdt-v3"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Text-to-speech model">
          <SettingsSelect
            label="Text-to-speech model"
            defaultValue="kokoro"
            options={["kokoro", "piper"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Voice">
          <SettingsSelect
            label="Voice"
            defaultValue="af_heart"
            options={["af_heart", "bf_emma", "am_adam"]}
            onValueChange={fn()}
          />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Listening">
        <SettingsRow label="How you talk">
          <Seg
            label="How you talk"
            value="pushToTalk"
            options={[
              ["pushToTalk", "Push to talk"],
              ["conversation", "Conversation"],
            ]}
          />
        </SettingsRow>
        <SettingsRow label="Pause that ends a phrase" description="Longer helps when you speak slowly or pause often.">
          <div className="flex w-60 max-w-full min-w-0 items-center gap-3">
            <Slider
              thumbLabels={["Pause that ends a phrase"]}
              min={250}
              max={1500}
              step={50}
              value={[pause]}
              onValueChange={([next]) => setPause(next ?? pause)}
              valueText={(value) => `${value} ms`}
            />
            <span className="shrink-0 text-sm tabular-nums">{pause} ms</span>
          </div>
        </SettingsRow>
        <SettingsRow label="Noise suppression" description="The browser's filter. Turn it off when it cuts your words.">
          <Toggle label="Noise suppression" on={false} />
        </SettingsRow>
        <SettingsRow
          label="Speak replies"
          description="Reads the agent's replies aloud. Leave it off when you use a screen reader."
        >
          <Toggle label="Speak replies" on={false} />
        </SettingsRow>
      </SettingsGroup>
      <VoiceControl
        mode="pushToTalk"
        state={talk}
        level={0.6}
        transcript={talk === "listening" ? "show numbers" : undefined}
        shortcut="Control+Space"
        onStart={() => setTalk("listening")}
        onEnd={() => setTalk("idle")}
        onStop={() => setTalk("idle")}
      />
    </>
  )
}

function Security() {
  return (
    <>
      <SettingsGroup title="Passkeys">
        <PasskeyList
          passkeys={passkeys}
          now={now}
          onRemove={fn()}
          onAdd={fn()}
          text={passkeyText}
          className="rounded-none border-0"
        />
      </SettingsGroup>
      <SettingsGroup title="Recovery">
        <SettingsRow label="Recovery codes" description="8 of 10 left. Keep them offline.">
          <Button size="sm" onClick={fn()}>
            Show new codes
          </Button>
        </SettingsRow>
        <SettingsRow label="Recovery contact" description="Gets a link if you lose every passkey">
          <Muted>Not set</Muted>
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Signed in" action={signOutAction}>
        <SettingsRow icon={icons.globe} label="This browser" description={thisBrowserDescription} />
        <SettingsRow icon={icons.smartphone} label="Popcan on a phone" description="Last seen 2 h ago">
          <Revoke name="Popcan on a phone" />
        </SettingsRow>
        <SettingsRow icon={icons.globe} label="Browser on a laptop" description="Last seen 6 days ago">
          <Revoke name="Browser on a laptop" />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Sessions">
        <SettingsRow label="Stay signed in for">
          <SettingsSelect
            label="Stay signed in for"
            defaultValue="30 days"
            options={["1 day", "7 days", "30 days", "90 days"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow
          label="Ask for a passkey before risky steps"
          description="Payments, revealing passwords, deleting data"
        >
          <Toggle label="Ask for a passkey before risky steps" on />
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

function Access() {
  return (
    <>
      <SettingsGroup title="MCP clients">
        <TokenList
          label="MCP clients"
          tokens={mcpClients}
          capabilities={capabilities}
          now={now}
          onRevoke={fn()}
          className="rounded-none border-0"
        />
        <SettingsAction hint="Shows a one-time code to paste into the client">
          <Button size="sm" onClick={fn()}>
            {addIcon}
            Connect a client
          </Button>
        </SettingsAction>
      </SettingsGroup>
      <SettingsGroup title="Tokens">
        <TokenList
          tokens={tokens}
          capabilities={capabilities}
          now={now}
          onRevoke={fn()}
          className="rounded-none border-0"
        />
        <SettingsAction>
          <Button size="sm" onClick={fn()}>
            {addIcon}
            New token
          </Button>
        </SettingsAction>
      </SettingsGroup>
      <SettingsGroup title="Limits">
        <SettingsRow label="Token lifetime" description="Longest a new token may live">
          <SettingsSelect
            label="Token lifetime"
            defaultValue="30 days"
            options={["7 days", "30 days", "90 days"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Requests per minute" description="Per client">
          <Input
            aria-label="Requests per minute"
            defaultValue="120"
            inputMode="numeric"
            className="w-50 max-w-full tabular-nums"
          />
        </SettingsRow>
        <SettingsRow label="Allowed origins" description="Browsers that may call the API">
          <Mono>https://popcan.example.com</Mono>
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

function ManageNode({ name }: { name: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="flat" aria-label={`Manage ${name}`}>
          Manage
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={fn()}>
          <RotateCw aria-hidden />
          Restart
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={fn()}>
          <ArrowRightLeft aria-hidden />
          Drain devices
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="danger" onSelect={fn()}>
          <Trash2 aria-hidden />
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Nodes() {
  return (
    <>
      <SettingsGroup title="Connected">
        <SettingsRow
          icon={icons.hardDrive}
          iconTone="primary"
          label="lab.example.net"
          description={primaryNodeDescription}
        >
          <ManageNode name="lab.example.net" />
        </SettingsRow>
        <SettingsRow icon={icons.hardDrive} iconTone="primary" label="home-box" description={homeBoxDescription}>
          <ManageNode name="home-box" />
        </SettingsRow>
        <SettingsAction hint="Run one command on the new machine">
          <Button size="sm" onClick={fn()}>
            {addIcon}
            Pair a node
          </Button>
        </SettingsAction>
      </SettingsGroup>
      <SettingsGroup title="Placement">
        <SettingsRow label="New devices go to">
          <SettingsSelect
            label="New devices go to"
            defaultValue="Least busy"
            options={["Least busy", "Primary", "Ask every time"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Move devices when a node is full">
          <Toggle label="Move devices when a node is full" on={false} />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Node trust">
        <SettingsRow label="Request signing" description="Nodes sign every request to each other">
          <Tag tone="ok">
            <Check aria-hidden />
            On
          </Tag>
        </SettingsRow>
        <SettingsRow label="Rotate node keys" description="Last rotated 12 days ago">
          <Button size="sm" onClick={fn()}>
            Rotate now
          </Button>
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

function Network() {
  return (
    <>
      <SettingsGroup title="Address">
        <SettingsRow label="Public address" description="Where you open Popcan">
          <Mono>https://popcan.example.com</Mono>
        </SettingsRow>
        <SettingsRow label="Certificate" description="Renews automatically">
          <Tag tone="ok" className="tabular-nums">
            Valid · 61 days
          </Tag>
        </SettingsRow>
        <SettingsRow label="Reach it through">
          <Seg
            label="Reach it through"
            value="tunnel"
            options={[
              ["direct", "Direct"],
              ["tunnel", "Tunnel"],
              ["lan", "Local only"],
            ]}
          />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Device traffic">
        <SettingsRow label="DNS, VPN and routing" description="Quiet DNS · 3 VPN connected · 6 rules">
          <Button size="sm" onClick={fn()}>
            Open Internet
            <ChevronRight aria-hidden className="rtl:-scale-x-100" />
          </Button>
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Agent egress">
        <SettingsRow label="Agents reach" description="Everything else is blocked">
          <Muted>3 model providers</Muted>
        </SettingsRow>
        <SettingsRow label="Allow other hosts">
          <Button size="sm" onClick={fn()}>
            Edit list
          </Button>
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

function Notify() {
  return (
    <>
      <SettingsGroup title="Deliver to">
        <SettingsRow icon={icons.globe} iconTone="primary" label="Browser push" description="This browser">
          <Toggle label="Browser push" on />
        </SettingsRow>
        <SettingsRow icon={icons.smartphone} iconTone="primary" label="Phone push" description="Popcan on a phone">
          <Toggle label="Phone push" on />
        </SettingsRow>
        <SettingsRow icon={icons.mail} label="Email" description={ownerEmail}>
          <Toggle label="Email" on={false} />
        </SettingsRow>
        <SettingsRow icon={icons.messageCircle} label="Messenger bot" description="Not connected">
          <Button size="sm" onClick={fn()}>
            Connect
          </Button>
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="What reaches you">
        <SettingsRow label="Agent needs approval">
          <SettingsSelect
            label="Agent needs approval"
            defaultValue="Push and Inbox"
            options={["Push and Inbox", "Inbox only"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="App notifications from devices">
          <SettingsSelect
            label="App notifications"
            defaultValue="Inbox only"
            options={["Push and Inbox", "Inbox only", "Off"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Failed tasks and backups">
          <SettingsSelect
            label="Failed tasks and backups"
            defaultValue="Push and Inbox"
            options={["Push and Inbox", "Inbox only", "Daily digest"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Achievements">
          <Toggle label="Achievements" on />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Quiet hours">
        <SettingsRow label="Hold pushes" description="Approvals still wait in Inbox">
          <Toggle label="Hold pushes" on />
        </SettingsRow>
        <SettingsRow label="From">
          <span className="text-sm tabular-nums">23:00 – 07:30</span>
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

function StorageBar() {
  return (
    <Panel padding="lg">
      <SpendBreakdown
        items={store}
        label="Storage on lab.example.net"
        format={gigabytes}
        summary={storageSummary}
        capacity={storageCap}
        legend="inline"
        showShares={false}
      />
    </Panel>
  )
}

function Storage() {
  return (
    <>
      <StorageBar />
      <SettingsGroup title="Keep">
        <SettingsRow label="Session recordings">
          <SettingsSelect
            label="Session recordings"
            defaultValue="14 days"
            options={["3 days", "14 days", "30 days", "Forever"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Captured traffic" description="Request and response bodies">
          <SettingsSelect
            label="Captured traffic"
            defaultValue="3 days"
            options={["1 day", "3 days", "7 days"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Logcat">
          <SettingsSelect
            label="Logcat"
            defaultValue="7 days"
            options={["1 day", "7 days", "30 days"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Skill artifacts" description="Agents read them to fix failing skills">
          <SettingsSelect
            label="Skill artifacts"
            defaultValue="Last 20 runs"
            options={["Last 5 runs", "Last 20 runs", "Last 100 runs"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Task run history">
          <SettingsSelect
            label="Task run history"
            defaultValue="90 days"
            options={["30 days", "90 days", "1 year"]}
            onValueChange={fn()}
          />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Clean up">
        <SettingsRow label="When a disk passes" description="Oldest recordings go first">
          <SettingsSelect
            label="Cleanup threshold"
            defaultValue="85%"
            options={["75%", "85%", "95%"]}
            onValueChange={fn()}
          />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Free space now">
        <StorageCleanup
          items={sampleCleanupItems}
          framed={false}
          description="About 38 GB can go"
          className="px-3 py-2.5"
          onCleanUp={fn()}
        />
      </SettingsGroup>
    </>
  )
}

function Privacy() {
  return (
    <>
      <SettingsNote icon={shieldIcon}>
        Popcan keeps nothing outside your servers. Logs hold ids, counts and timings, never screen text, messages or
        passwords.
      </SettingsNote>
      <SettingsGroup title="Audit log">
        <SettingsRow
          icon={icons.history}
          iconTone="agent"
          label="Every action by you, agents, MCP clients and tasks"
          description={auditDescription}
        >
          <Button size="sm" onClick={fn()}>
            Open log
          </Button>
        </SettingsRow>
        <SettingsRow label="Export" description="Signed JSON, one line per entry">
          <Button size="sm" onClick={fn()}>
            <Download aria-hidden />
            Export
          </Button>
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Sharing">
        <SettingsRow label="Anonymous usage counts" description="Which pages are opened, nothing else">
          <Toggle label="Anonymous usage counts" on={false} />
        </SettingsRow>
        <SettingsRow label="Crash reports" description="Stack traces without content">
          <Toggle label="Crash reports" on={false} />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Agents and content">
        <SettingsRow label="Agents may read screen text of">
          <SettingsSelect
            label="Agents may read screen text"
            defaultValue="Bound apps only"
            options={["Bound apps only", "All apps", "No apps"]}
            onValueChange={fn()}
          />
        </SettingsRow>
        <SettingsRow label="Blur sensitive fields in recordings">
          <Toggle label="Blur sensitive fields" on />
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

function Integrations() {
  return (
    <>
      <SettingsGroup title="Skills repository">
        <SettingsRow label="Git remote" description="Skills are pushed here">
          <Mono>git@example.com:alex/skills.git</Mono>
        </SettingsRow>
        <SettingsRow label="Push after every agent commit">
          <Toggle label="Push after every agent commit" on />
        </SettingsRow>
        <SettingsRow label="Deploy key" description="Read and write, this server only">
          <Button size="sm" onClick={fn()}>
            Show public key
          </Button>
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Webhooks">
        <SettingsRow
          icon={icons.webhook}
          iconTone="ok"
          label={webhookLabel}
          description="Task failed · backup finished · 2 failures this week"
        >
          <Button size="sm" variant="flat" onClick={fn()}>
            Edit
          </Button>
        </SettingsRow>
        <SettingsAction>
          <Button size="sm" onClick={fn()}>
            {addIcon}
            Add a webhook
          </Button>
        </SettingsAction>
      </SettingsGroup>
      <SettingsGroup title="Calendar">
        <SettingsRow label="Subscribe from another app" description="Read-only feed of all device calendars">
          <Button size="sm" onClick={fn()}>
            <Copy aria-hidden />
            Copy feed address
          </Button>
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

function Updates() {
  return (
    <>
      <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-surface px-3.5 py-3">
        <SettingsIcon size="lg" tone="ok">
          {icons.check}
        </SettingsIcon>
        <span className="grid min-w-0 leading-snug">
          <b className="truncate text-base font-semibold">Popcan is up to date</b>
          <span className="truncate text-xs text-muted-foreground">{updateDescription}</span>
        </span>
        <Button size="sm" onClick={fn()}>
          Check now
        </Button>
      </div>
      <SettingsGroup title="Channel">
        <SettingsRow label="Updates from">
          <Seg
            label="Update channel"
            value="stable"
            options={[
              ["stable", "Stable"],
              ["beta", "Beta"],
            ]}
          />
        </SettingsRow>
        <SettingsRow label="Install automatically" description="Between 03:00 and 05:00, after the backup">
          <Toggle label="Install automatically" on />
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Images">
        <SettingsRow
          icon={icons.smartphone}
          iconTone="primary"
          label="device:16"
          description={
            <>
              <Mono>sha256:4f2a…91c0</Mono> · 3 devices
            </>
          }
        >
          <Tag tone="ok">Current</Tag>
        </SettingsRow>
        <SettingsRow
          icon={icons.bot}
          iconTone="agent"
          label="agent"
          description={
            <>
              <Mono>2026.12</Mono> · built-in agent
            </>
          }
        >
          <Tag tone="agent">Update ready</Tag>
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

function Danger() {
  return (
    <>
      <SettingsGroup title="Export">
        <SettingsRow
          label="Everything as an archive"
          description="Settings, vault, skills, tasks, calendars. Not device images."
        >
          <Button size="sm" onClick={fn()}>
            <Download aria-hidden />
            Export
          </Button>
        </SettingsRow>
      </SettingsGroup>
      <SettingsGroup title="Danger zone" tone="danger">
        <SettingsRow label="Forget all agent memory" description="Chats, artifacts and notes agents kept">
          <InlineConfirm label="Forget" question="Forget all agent memory?" confirmLabel="Forget" onConfirm={fn()} />
        </SettingsRow>
        <SettingsRow label="Reset Popcan" description="Removes every device, setting and secret on all servers">
          <Button size="sm" variant="danger" onClick={fn()}>
            Reset…
          </Button>
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

function About() {
  return (
    <>
      <div className="grid min-w-0 justify-items-center gap-0.5 rounded-lg border border-border bg-surface p-5.5 text-center">
        <span
          aria-hidden
          className="mb-1.5 grid size-11 place-items-center rounded-xl bg-brand text-brand-foreground [&_svg]:size-5"
        >
          <Box />
        </span>
        <b className="text-base font-semibold">popcan</b>
        <span className="text-sm text-muted-foreground tabular-nums">2026.12.1</span>
        <span className="text-sm text-muted-foreground">A virtual phone on your own server. Runs Android apps.</span>
      </div>
      <SettingsGroup title="Details">
        <SettingsRow label="Licences" description="Open-source parts and their licences">
          <Button size="sm" onClick={fn()}>
            Show
          </Button>
        </SettingsRow>
        <SettingsRow label="Support Popcan">
          <Button size="sm" onClick={fn()}>
            Open
          </Button>
        </SettingsRow>
      </SettingsGroup>
    </>
  )
}

const bodies: Record<CategoryId, () => ReactNode> = {
  general: () => <General />,
  appearance: () => <Appearance />,
  accessibility: () => <Accessibility />,
  voice: () => <Voice />,
  security: () => <Security />,
  access: () => <Access />,
  nodes: () => <Nodes />,
  network: () => <Network />,
  notify: () => <Notify />,
  storage: () => <Storage />,
  privacy: () => <Privacy />,
  integrations: () => <Integrations />,
  updates: () => <Updates />,
  danger: () => <Danger />,
  about: () => <About />,
}

function matches(category: Category, query: string) {
  const needle = query.trim().toLowerCase()
  return !needle || `${category.label} ${category.keywords}`.toLowerCase().includes(needle)
}

function SettingsPage({ initial = "general", initialQuery = "" }: { initial?: CategoryId; initialQuery?: string }) {
  const [selected, setSelected] = useState<CategoryId>(initial)
  const [query, setQuery] = useState(initialQuery)
  const visible = categories.filter((category) => matches(category, query))
  const current = visible.find((category) => category.id === selected) ?? visible[0]
  const search = useMemo(
    () => (
      <Input
        aria-label="Find a setting"
        placeholder="Find a setting"
        type="search"
        variant="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        start={searchIcon}
      />
    ),
    [query],
  )
  return (
    <PageShell section="settings" subtitle="This Popcan and its servers" status={pageStatus}>
      <SettingsLayout
        className="h-full"
        sections={visible}
        value={current?.id ?? ""}
        onValueChange={(id) => {
          const next = categories.find((category) => category.id === id)
          if (next) setSelected(next.id)
        }}
        search={search}
        emptyNav="No settings match"
        description={current?.intro}
        links={elsewhere}
        linksLabel="Elsewhere"
        onLinkClick={fn()}
      >
        {current ? bodies[current.id]() : <Intro>Nothing matches “{query}”. Try another word.</Intro>}
      </SettingsLayout>
    </PageShell>
  )
}

const meta = {
  title: "Pages/Settings",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <SettingsPage /> }

export const SignInAndSecurity: Story = { render: () => <SettingsPage initial="security" /> }

export const ApiAndMcpAccess: Story = { render: () => <SettingsPage initial="access" /> }

export const StorageAndRetention: Story = { render: () => <SettingsPage initial="storage" /> }

export const NothingMatches: Story = { render: () => <SettingsPage initialQuery="bluetooth" /> }

export const AccessibilityPage: Story = { render: () => <SettingsPage initial="accessibility" /> }

export const VoicePage: Story = { render: () => <SettingsPage initial="voice" /> }
