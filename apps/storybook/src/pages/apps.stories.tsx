import {
  sampleApp,
  sampleAppHistory,
  sampleApps,
  sampleAppSkills,
  sampleCaptions,
  sampleChatScreen,
  sampleDialogScreen,
  sampleReviews,
  SampleScreen,
  sampleScreenSize,
  sampleShots,
  sampleStoreText,
  sampleTapTargets,
  sampleTaskSteps,
  type SampleApp,
} from "@popcan/storybook-kit"
import {
  A11yModeBadge,
  AddAppTile,
  AgentAccessRow,
  AgentPointer,
  ApkCompare,
  ApkDrop,
  AppAccessRow,
  AppBoard,
  AppCard,
  AppCardSkeleton,
  appGroupLabels,
  AppHeader,
  AppHistory,
  AppHistorySkeleton,
  AppList,
  AppListGroup,
  AppListItem,
  AppListLink,
  AppListSkeleton,
  ApprovalCard,
  AppSkillCard,
  AppTabs,
  AppTaskCard,
  AppTile,
  AppTileGrid,
  AppUpdateCard,
  AppUpdateLink,
  AppUpdateList,
  AppUpdatePolicy,
  AppUpdateRow,
  Button,
  Callout,
  CameraInputCard,
  CaptionsPanel,
  ChipGroup,
  DeviceA11yMirror,
  DeviceStage,
  Empty,
  ExitPicker,
  groupApps,
  InlineConfirm,
  Input,
  KeyValueGrid,
  LauncherGrid,
  LinkRow,
  LinkRowList,
  LiveScreen,
  Panel,
  PermissionsDelta,
  NumberOverlay,
  PhoneLayout,
  projectInto,
  Progress,
  RatingSummary,
  ReleaseNotes,
  RequestedPermissions,
  ReviewList,
  ScreenshotStrip,
  SegmentedControl,
  SegmentedControlItem,
  SignerNote,
  StageControls,
  StageOverlay,
  StoreFacts,
  StoreHeader,
  StoreHeaderSkeleton,
  StoreLinks,
  StoreNotes,
  StoreResult,
  StoreResultList,
  StoreResultSkeleton,
  StoreSearch,
  StoreText,
  StoreVersionList,
  TellAgent,
  VoiceControl,
  type AgentAccess,
  type ApkFacts,
  type ApkVerdict,
  appSources,
  type AppSource,
  type AppState,
  type AppUpdateMode,
  type AppUpdateStatus,
  type CameraInputMode,
  type CameraInputStatus,
  type KeyboardMode,
  type LauncherSection,
  type RouteExit,
  type StoreFactValues,
  type StoreInstallState,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  ArrowUp,
  ChevronRight,
  Copy,
  Eye,
  Globe,
  HardDrive,
  KeyRound,
  LayoutGrid,
  MapPin,
  Plus,
  RotateCw,
  Save,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Tab = "now" | "permissions" | "history" | "app"
type View = "board" | "app" | "updates" | "install" | "store" | "phone" | "home-screen" | "screen-reader"
type ScreenView = "video" | "text" | "both"
type Load = "ready" | "loading" | "error" | "empty"
type StoreId = "weatherly" | "attic" | "notes" | "ledger"
type ListFilter = "all" | "updates" | "agent"

const now = Date.UTC(2026, 11, 17, 9, 44)
const go = fn()
const sourceNames: Record<AppSource, string> = { "google-play": "Google Play", "f-droid": "F-Droid", file: "A file" }

const updateIcon = <ArrowUp />
const boardIcon = <LayoutGrid />
const phoneIcon = <Smartphone />
const chevron = <ChevronRight className="rtl:-scale-x-100" />
const shieldIcon = <ShieldCheck />
const globeIcon = <Globe />
const keyIcon = <KeyRound />
const eyeIcon = <Eye />
const placeIcon = <MapPin />
const profilesIcon = <Users />
const restartIcon = <RotateCw />
const saveIcon = <Save />
const spaceIcon = <HardDrive />
const copyIcon = <Copy />

const screens = new Map(
  sampleApps.map((app) => [app.id, <SampleScreen key={app.id} paint={app.paint} title={app.name} />]),
)

function withStates(states: Partial<Record<string, AppState>>): SampleApp[] {
  return sampleApps.map((app) => Object.assign({ ...app }, states[app.id] ? { state: states[app.id] } : {}))
}

function Page({ children }: { children: ReactNode }) {
  return <div className="grid w-full max-w-5xl min-w-0 content-start gap-6 p-5">{children}</div>
}

function Title({ children }: { children: ReactNode }) {
  return <h2 className="min-w-0 text-title font-semibold">{children}</h2>
}

function Columns({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(21rem,100%),1fr))] items-start gap-4">
      {children}
    </div>
  )
}

const filters = [
  { value: "all", label: "All" },
  { value: "updates", label: "With an update" },
  { value: "agent", label: "Agent in use" },
]

function Rail({
  apps,
  load,
  view,
  current,
  updates,
}: {
  apps: readonly SampleApp[]
  load: Load
  view: View
  current?: string
  updates: number
}) {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<ListFilter>("all")
  const found = apps.filter(
    (app) =>
      app.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (filter === "all" || (filter === "updates" ? app.update !== undefined : app.state === "agent")),
  )
  const header = useMemo(
    () => (
      <>
        <div className="flex min-w-0 items-center justify-between gap-2">
          <h2 className="min-w-0 truncate text-title font-semibold">Apps</h2>
          <Button size="sm" variant="primary" onClick={() => go("install")}>
            <Plus aria-hidden />
            Install
          </Button>
        </div>
        <Input
          type="search"
          aria-label="Find an app"
          placeholder="Find an app"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <ChipGroup
          items={filters}
          label="Show"
          value={filter}
          onValueChange={(next) => setFilter(next as ListFilter)}
        />
      </>
    ),
    [query, filter],
  )
  const footer = useMemo(
    () => (
      <AppListLink
        icon={phoneIcon}
        end={chevron}
        label="The phone"
        description="On, 41 of 128 GB used"
        selected={view === "phone" || view === "home-screen"}
        onClick={() => go("phone")}
      />
    ),
    [view],
  )
  return (
    <AppList label="Your apps" aria-busy={load === "loading" || undefined} header={header} footer={footer}>
      <AppListLink icon={boardIcon} label="See all at once" selected={view === "board"} onClick={() => go("board")} />
      {updates > 0 && (
        <AppListLink
          tone="ok"
          icon={updateIcon}
          label={`${updates} updates`}
          selected={view === "updates"}
          onClick={() => go("updates")}
        />
      )}
      {load === "loading" ? (
        <AppListSkeleton rows={8} />
      ) : load === "error" ? (
        <Empty title="The phone does not answer" description="Its apps show here when it is back." />
      ) : found.length === 0 ? (
        <Empty
          title={apps.length === 0 ? "No apps yet" : "No app fits"}
          description={apps.length === 0 ? "Install the first one." : "Try another name, or look in the stores."}
        />
      ) : (
        groupApps(found).map((group) => (
          <AppListGroup
            key={group.id}
            label={appGroupLabels[group.id]}
            tone={group.id === "needs-you" ? "warn" : group.id === "in-use" ? "agent" : "neutral"}
          >
            {group.apps.map((app) => (
              <AppListItem
                key={app.id}
                name={app.name}
                paint={app.paint}
                state={app.state}
                line={app.line}
                unread={app.state === "ready" ? app.unread : undefined}
                update={app.update !== undefined}
                progress={app.state === "installing" ? 0.42 : undefined}
                selected={view === "app" && app.id === current}
                onClick={() => go(app.id)}
              />
            ))}
          </AppListGroup>
        ))
      )}
    </AppList>
  )
}

function Board({ apps, load }: { apps: readonly SampleApp[]; load: Load }) {
  const groups = groupApps(apps)
  const of = (...ids: string[]) => groups.filter((group) => ids.includes(group.id)).flatMap((group) => group.apps)
  const busy = of("needs-you", "in-use", "next")
  const quiet = of("installing", "ready", "off")
  const agents = apps.filter((app) => app.state === "agent").length
  const asking = apps.filter((app) => app.state === "needs-you").length
  return (
    <>
      <AppHeader
        title="Your apps"
        subtitle={apps.length > 0 ? `${agents} in use by the agent, ${asking} needs you` : undefined}
        back={{ onClick: () => go("list") }}
      />
      <Page>
        {load === "error" ? (
          <Callout tone="danger" role="alert" title="The phone does not answer">
            Popcan tries again by itself. Your apps and their data are safe.
            <Button size="sm" className="mt-2" onClick={() => go("retry")}>
              Try again
            </Button>
          </Callout>
        ) : load === "loading" ? (
          <AppBoard aria-busy>
            <AppCardSkeleton />
            <AppCardSkeleton />
            <AppCardSkeleton />
          </AppBoard>
        ) : (
          <>
            {busy.length > 0 && (
              <AppBoard>
                {busy.map((app) => (
                  <AppCard
                    key={app.id}
                    name={app.name}
                    paint={app.paint}
                    state={app.state}
                    line={app.line}
                    screen={screens.get(app.id)}
                    onClick={() => go(app.id)}
                  />
                ))}
              </AppBoard>
            )}
            <section className="grid min-w-0 gap-3">
              <Title>{apps.length > 0 ? "Ready when you are" : "Install your first app"}</Title>
              <AppTileGrid>
                {quiet.map((app) => (
                  <AppTile
                    key={app.id}
                    name={app.name}
                    paint={app.paint}
                    state={app.state}
                    line={app.line}
                    unread={app.unread}
                    update={app.update !== undefined}
                    progress={app.state === "installing" ? 0.42 : undefined}
                    onClick={() => go(app.id)}
                  />
                ))}
                <AddAppTile onClick={() => go("install")} />
              </AppTileGrid>
            </section>
          </>
        )}
      </Page>
    </>
  )
}

function Tell() {
  const [value, setValue] = useState("")
  return (
    <TellAgent
      value={value}
      onValueChange={setValue}
      onSend={() => {
        go("tell", value)
        setValue("")
      }}
    />
  )
}

const tell = <Tell />

const payment = (
  <KeyValueGrid
    layout="rows"
    items={[
      { id: "sum", label: "Sum", value: "€42.10" },
      { id: "to", label: "To", value: "Fjord Air" },
      { id: "for", label: "For", value: "A checked bag to Lisbon" },
      { id: "from", label: "From", value: "Everyday account, card ending 4417" },
    ]}
  />
)

function Side({ app }: { app: SampleApp }) {
  if (app.state === "installing") {
    return (
      <Panel as="section" padding="lg" className="gap-3">
        <Title>Installing {app.name}</Title>
        <Progress value={42} label={`Installing ${app.name}`} valueText="42%" />
        <p className="text-sm text-muted-foreground">Checking who signed it. You can leave this page.</p>
      </Panel>
    )
  }
  if (app.state === "off") {
    return (
      <Callout title={`${app.name} is turned off`} tone="neutral">
        Its data stays. It can&apos;t run, use the internet or send notifications until you turn it on.
      </Callout>
    )
  }
  if (app.state === "needs-you") {
    return (
      <ApprovalCard
        headingAs="h2"
        title="Confirm this payment?"
        requester="Your agent"
        task="Check in for the flight"
        details={payment}
        expiresAt={now + 9 * 60_000}
        now={now}
        allowLabel="Confirm €42.10"
        denyLabel="Don't pay"
        footnote="The agent presses Confirm in the app only after your yes."
        onAllow={() => go("confirm")}
        onDeny={() => go("refuse")}
      />
    )
  }
  if (app.state === "ready") {
    return (
      <AppSkillCard
        app={app.name}
        skills={app.source === "file" ? [] : sampleAppSkills}
        composer={tell}
        onRun={(id) => go("run", id)}
        onTeach={() => go("teach")}
      />
    )
  }
  const next = app.state === "next"
  return (
    <AppTaskCard
      title={next ? "Check in for the flight" : "Weekly groceries"}
      note={
        next
          ? "Starts by itself in about 2 min"
          : app.state === "you"
            ? "Paused while you use the app"
            : "Started by you at 9:30"
      }
      steps={next ? sampleTaskSteps.map(({ id, label }) => ({ id, label, status: "pending" })) : sampleTaskSteps}
      composer={tell}
      onStart={next ? () => go("start") : undefined}
      onStop={() => go("stop")}
    />
  )
}

function Now({ app, picture }: { app: SampleApp; picture: "live" | "connecting" | "lost" }) {
  const overlay = useMemo(
    () =>
      picture === "connecting" ? (
        <StageOverlay state="connecting" />
      ) : picture === "lost" ? (
        <StageOverlay state="failed" error="The phone stopped sending its picture" onRetry={() => go("retry")} />
      ) : undefined,
    [picture],
  )
  return (
    <div className="grid min-w-0 items-start gap-6 p-5 @5xl/phone-layout:grid-cols-[21rem_minmax(0,1fr)]">
      <LiveScreen
        app={app.name}
        state={app.state}
        agentWaiting={app.state === "you"}
        overlay={overlay}
        onAction={(action) => go(action)}
        className="mx-auto"
      >
        {picture === "live" && (
          <>
            {screens.get(app.id)}
            {app.state === "agent" && <AgentPointer x={0.4} y={0.45} />}
          </>
        )}
      </LiveScreen>
      <div className="grid min-w-0 content-start gap-3">
        <Side app={app} />
        {app.state !== "installing" && (
          <LinkRowList>
            <LinkRow
              icon={shieldIcon}
              iconTone="ok"
              label="Pays only with your yes. Knows your city, not your address"
              description="See all permissions"
              onClick={() => go("permissions")}
            />
          </LinkRowList>
        )}
      </div>
    </div>
  )
}

const agentRows: readonly { id: string; label: string; description: string; start: AgentAccess }[] = [
  {
    id: "open",
    label: "Open the app and tap",
    description: "Agents can read the screen and press buttons",
    start: "allow",
  },
  { id: "send", label: "Send messages", description: "Anything another person will see", start: "allow" },
  { id: "pay", label: "Pay", description: "Orders, transfers, subscriptions", start: "ask" },
  { id: "delete", label: "Delete", description: "Messages, orders, files in the app", start: "allow" },
]

const gets = [
  {
    id: "place",
    label: "Place",
    start: "city",
    options: [
      { value: "exact", label: "Exact", description: "Sees the exact address" },
      { value: "city", label: "City only", description: "Sees Riverton, not the street" },
      { value: "off", label: "Off", description: "Sees no place" },
    ],
  },
  {
    id: "camera",
    label: "Camera",
    start: "black",
    options: [
      { value: "on", label: "On", description: "Sees the camera you connect" },
      { value: "black", label: "Black picture", description: "Gets a black picture and keeps working" },
      { value: "off", label: "Off", description: "Cannot open the camera" },
    ],
  },
  {
    id: "contacts",
    label: "Contacts",
    start: "none",
    options: [
      { value: "all", label: "All 214", description: "Sees every contact" },
      { value: "chosen", label: "Chosen 3", description: "Sees only the people you picked" },
      { value: "none", label: "None", description: "Sees an empty list" },
    ],
  },
  {
    id: "notifications",
    label: "Notifications",
    start: "all",
    options: [
      { value: "all", label: "All", description: "All of them show in your Inbox" },
      { value: "important", label: "Important", description: "Only codes, orders and people" },
      { value: "off", label: "Off", description: "None show in your Inbox" },
    ],
  },
] as const

const exits: readonly RouteExit[] = [
  { id: "home", label: "Your home", tone: "neutral" },
  { id: "vpn", label: "VPN in Oslo", tone: "ok" },
  { id: "none", label: "No internet", tone: "danger" },
]

function Permissions({ app, disabledReason }: { app: SampleApp; disabledReason?: string }) {
  const [agent, setAgent] = useState<Partial<Record<string, AgentAccess>>>({ send: "ask" })
  const [own, setOwn] = useState<Partial<Record<string, string>>>({ contacts: "chosen" })
  const [exit, setExit] = useState("home")
  const exitPicker = useMemo(
    () => (
      <ExitPicker
        label="Internet"
        exits={exits}
        value={exit}
        onValueChange={setExit}
        disabled={Boolean(disabledReason)}
      />
    ),
    [exit, disabledReason],
  )
  return (
    <Page>
      <Columns>
        <Panel as="section" padding="lg" className="gap-3">
          <Title>What agents may do here</Title>
          <div>
            {agentRows.map((row) => (
              <AgentAccessRow
                key={row.id}
                label={row.label}
                description={row.description}
                value={agent[row.id] ?? row.start}
                inherited={agent[row.id] === undefined}
                disabledReason={disabledReason}
                onValueChange={(value) => setAgent({ ...agent, [row.id]: value })}
                onReset={agent[row.id] === undefined ? undefined : () => setAgent({ ...agent, [row.id]: undefined })}
              />
            ))}
          </div>
        </Panel>
        <Panel as="section" padding="lg" className="gap-3">
          <Title>What {app.name} gets from your phone</Title>
          <div>
            {gets.map((row) => (
              <AppAccessRow
                key={row.id}
                label={row.label}
                options={row.options}
                value={own[row.id] ?? row.start}
                inherited={own[row.id] === undefined}
                disabledReason={disabledReason}
                onValueChange={(value) => setOwn({ ...own, [row.id]: value })}
                onReset={own[row.id] === undefined ? undefined : () => setOwn({ ...own, [row.id]: undefined })}
              />
            ))}
            <AppAccessRow label="Internet" description="Where the app goes online from" control={exitPicker} />
          </div>
        </Panel>
        <LinkRowList>
          <LinkRow
            icon={keyIcon}
            label="Sign-in"
            description="anna@example.com, kept in Stash"
            action="Change"
            onClick={() => go("sign-in")}
          />
          <LinkRow
            icon={eyeIcon}
            label="Traffic"
            description="You can see what it sends and to whom"
            action="Look"
            onClick={() => go("traffic")}
          />
          <LinkRow
            icon={globeIcon}
            label="Rules for every app"
            description="What new apps start with"
            action="Open"
            onClick={() => go("defaults")}
          />
        </LinkRowList>
      </Columns>
    </Page>
  )
}

function History({ load }: { load: Load }) {
  return (
    <Page>
      <Panel as="section" padding="lg" className="gap-4" aria-busy={load === "loading" || undefined}>
        <Title>Who did what</Title>
        {load === "loading" ? (
          <AppHistorySkeleton />
        ) : load === "empty" ? (
          <Empty title="Nothing happened here yet" description="What you and the agent do shows up here." />
        ) : load === "error" ? (
          <Callout tone="danger" role="alert" title="The history did not load">
            <Button size="sm" onClick={() => go("retry")}>
              Try again
            </Button>
          </Callout>
        ) : (
          <AppHistory
            entries={sampleAppHistory}
            more={{ hasMore: true, onLoadMore: () => go("older"), label: "Show older" }}
          />
        )}
      </Panel>
    </Page>
  )
}

const shiftly: ApkFacts = {
  version: "1.4",
  size: "34 MB",
  signer: "Example Works",
  packageName: "com.example.shiftly",
  made: "2 Nov 2026",
}

const files: Record<ApkVerdict, { name: string; facts?: ApkFacts; permissions?: readonly string[] }> = {
  replace: {
    name: "shiftly-1.5.apk",
    facts: { ...shiftly, version: "1.5", size: "35 MB", made: "12 Dec 2026" },
    permissions: ["Camera"],
  },
  older: { name: "shiftly-1.3.apk", facts: { ...shiftly, version: "1.3", made: "1 Sep 2026" }, permissions: [] },
  signer: {
    name: "shiftly-1.5-fixed.apk",
    facts: { ...shiftly, version: "1.5", signer: "Unknown Person" },
    permissions: [],
  },
  unfit: { name: "shiftly-tv.apk", facts: { ...shiftly, version: "2.0" } },
  package: { name: "shift-planner.apk", facts: { ...shiftly, version: "8.0", packageName: "org.example.planner" } },
  new: {
    name: "trailmap-2.0.apk",
    facts: { version: "2.0", size: "61 MB", signer: "Hill Club", packageName: "com.example.trailmap" },
    permissions: ["Place", "Files"],
  },
  unreadable: { name: "half-a-file.apk" },
}

function FileCompare({ verdict, name }: { verdict: ApkVerdict; name: string }) {
  const file = files[verdict]
  return (
    <ApkCompare
      app={name}
      fileName={file.name}
      verdict={verdict}
      installed={verdict === "new" || verdict === "unreadable" ? undefined : shiftly}
      file={file.facts}
      newPermissions={file.permissions}
      onConfirm={() => go("install-file")}
      onCancel={() => go("other-file")}
    />
  )
}

function AboutApp({ app, update, verdict }: { app: SampleApp; update: AppUpdateStatus; verdict?: ApkVerdict }) {
  const fromFile = app.source === "file"
  return (
    <Page>
      {app.update && (
        <AppUpdateCard
          app={app.name}
          current={app.version}
          version={app.update.version}
          size={app.update.size}
          source={sourceNames[app.source]}
          notes={app.update.notes}
          status={update}
          onUpdate={() => go("update", app.id)}
          onCancel={() => go("cancel-update", app.id)}
        >
          <PermissionsDelta
            headingLevel={3}
            added={[{ id: "mic", label: "Microphone", description: "Voice search", risky: true }]}
          />
        </AppUpdateCard>
      )}
      {fromFile && (
        <Panel as="section" padding="lg" className="gap-3">
          <Title>Update from a file</Title>
          <p className="text-sm text-muted-foreground">
            You installed {app.name} from a file, so no store tells Popcan about new versions.
          </p>
          {verdict ? (
            <FileCompare verdict={verdict} name={app.name} />
          ) : (
            <ApkDrop onFile={(file) => go("file", file.name)} />
          )}
        </Panel>
      )}
      <Columns>
        <LinkRowList>
          <LinkRow
            icon={shieldIcon}
            label={`Version ${app.version}`}
            description={fromFile ? "From a file, added 2 Nov" : `From ${sourceNames[app.source]}, by ${app.maker}`}
            action={fromFile ? "Upload" : "Store page"}
            onClick={() => go("store", app.id)}
          />
          <LinkRow
            icon={spaceIcon}
            label="Space"
            description={`${app.size} with its data`}
            action="Clear cache"
            onClick={() => go("clear-cache")}
          />
          <LinkRow
            icon={copyIcon}
            label="Second copy"
            description="Use another account next to this one"
            action="Add a copy"
            onClick={() => go("second-copy")}
          />
        </LinkRowList>
        <Panel as="section" padding="lg" className="gap-3">
          <Title>Stop or remove</Title>
          <div className="flex min-w-0 flex-wrap gap-2">
            <Button onClick={() => go("restart")}>Restart the app</Button>
            <Button onClick={() => go("turn-off")}>Turn off</Button>
            <InlineConfirm
              label="Remove"
              question="Remove the app and its data from the phone?"
              confirmLabel="Remove"
              cancelLabel="Keep it"
              onConfirm={() => go("remove")}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Turned off, the app keeps its data but can&apos;t run, go online or notify you.
          </p>
        </Panel>
      </Columns>
    </Page>
  )
}

const tabLabels: readonly { id: Tab; label: string }[] = [
  { id: "now", label: "Now" },
  { id: "permissions", label: "Permissions" },
  { id: "history", label: "History" },
  { id: "app", label: "App" },
]

function Workspace({
  app,
  tab,
  load,
  picture,
  update,
  verdict,
  disabledReason,
}: {
  app: SampleApp
  tab: Tab
  load: Load
  picture: "live" | "connecting" | "lost"
  update: AppUpdateStatus
  verdict?: ApkVerdict
  disabledReason?: string
}) {
  const tabs = useMemo(
    () => <AppTabs label={app.name} tabs={tabLabels} value={tab} onValueChange={(next) => go("tab", next)} />,
    [app.name, tab],
  )
  const updateLink = useMemo(
    () =>
      app.update ? (
        <AppUpdateLink label={`Update to ${app.update.version}`} onClick={() => go("tab", "app")} />
      ) : undefined,
    [app.update],
  )
  return (
    <>
      <AppHeader
        title={app.name}
        app={app}
        state={app.state}
        back={{ onClick: () => go("list") }}
        update={updateLink}
        tabs={tabs}
      />
      {tab === "now" && <Now app={app} picture={picture} />}
      {tab === "permissions" && <Permissions app={app} disabledReason={disabledReason} />}
      {tab === "history" && <History load={load} />}
      {tab === "app" && <AboutApp app={app} update={update} verdict={verdict} />}
    </>
  )
}

const updateStatuses: readonly AppUpdateStatus[] = [
  { kind: "waiting" },
  { kind: "downloading", progress: 0.46 },
  { kind: "failed", reason: "Not enough space: it needs 120 MB more" },
  { kind: "available" },
]

function Updates({ apps, running }: { apps: readonly SampleApp[]; running: boolean }) {
  const [mode, setMode] = useState<AppUpdateMode>("tell")
  const waiting = apps.filter((app) => app.update !== undefined)
  const uploaded = apps.filter((app) => app.source === "file")
  const actions = useMemo(
    () =>
      waiting.length > 0 ? (
        <Button variant="primary" onClick={() => go("update-all")}>
          Update all
        </Button>
      ) : undefined,
    [waiting.length],
  )
  return (
    <>
      <AppHeader title="Updates" subtitle="Checked 20 min ago" back={{ onClick: () => go("list") }} actions={actions} />
      <Page>
        {waiting.length > 0 ? (
          <AppUpdateList>
            {waiting.map((app, index) => (
              <AppUpdateRow
                key={app.id}
                name={app.name}
                paint={app.paint}
                current={app.version}
                version={app.update?.version ?? ""}
                size={app.update?.size}
                source={sourceNames[app.source]}
                notes={app.update?.notes}
                status={(running ? updateStatuses[index] : undefined) ?? { kind: "available" }}
                onUpdate={() => go("update", app.id)}
                onCancel={() => go("cancel-update", app.id)}
              />
            ))}
          </AppUpdateList>
        ) : (
          <Empty title="Everything is up to date" description="Popcan looks for new versions every six hours." />
        )}
        <Panel padding="lg">
          <AppUpdatePolicy value={mode} onValueChange={setMode} />
        </Panel>
        {uploaded.length > 0 && (
          <LinkRowList>
            {uploaded.map((app) => (
              <LinkRow
                key={app.id}
                icon={updateIcon}
                label={`${app.name} ${app.version}`}
                description="Came from a file, you upload its updates"
                action="Upload"
                onClick={() => go("upload", app.id)}
              />
            ))}
          </LinkRowList>
        )}
      </Page>
    </>
  )
}

interface StoreApp {
  id: StoreId
  source: "google-play" | "f-droid"
  name: string
  maker: string
  paint: string
  summary: string
  facts: StoreFactValues
}

const storeApps: readonly StoreApp[] = [
  {
    id: "weatherly",
    source: "google-play",
    name: "Weatherly",
    maker: "Example Skies",
    paint: sampleApp("fjord").paint,
    summary: "Rain by the minute, and a calm week view",
    facts: {
      rating: 4.6,
      ratings: "128K",
      downloads: "5M+",
      size: "42 MB",
      updated: "3 Dec 2026",
      age: "3+",
      ads: false,
      purchases: true,
    },
  },
  {
    id: "attic",
    source: "google-play",
    name: "Attic",
    maker: "Attic Second-hand",
    paint: sampleApp("attic").paint,
    summary: "Buy and sell second-hand near you",
    facts: { rating: 4.2, ratings: "61K", downloads: "1M+", size: "121 MB", updated: "15 Dec 2026", ads: true },
  },
  {
    id: "notes",
    source: "f-droid",
    name: "Notes",
    maker: "Example Labs",
    paint: sampleApp("notes").paint,
    summary: "Plain notes that stay on your phone",
    facts: { licence: "GPL-3.0", size: "18 MB", updated: "28 Nov 2026", since: "2018", android: "8.0 or newer" },
  },
  {
    id: "ledger",
    source: "f-droid",
    name: "Open Ledger",
    maker: "The Ledger people",
    paint: sampleApp("chatter").paint,
    summary: "A household budget you own",
    facts: { licence: "AGPL-3.0", size: "12 MB", updated: "2 Oct 2026", since: "2020", android: "9 or newer" },
  },
]

function BeforeItStarts() {
  const [place, setPlace] = useState("city")
  const [agents, setAgents] = useState("may")
  return (
    <Panel as="section" padding="lg" className="gap-3">
      <Title>Before it starts</Title>
      <div>
        <AppAccessRow layout="stacked" label="Place" options={gets[0].options} value={place} onValueChange={setPlace} />
        <AppAccessRow
          layout="stacked"
          label="Agents"
          description="Paying always asks you first"
          options={[
            { value: "may", label: "May use it" },
            { value: "me", label: "Only me" },
          ]}
          value={agents}
          onValueChange={setAgents}
        />
      </div>
    </Panel>
  )
}

const installTitles: Record<ApkVerdict, string> = {
  replace: "You already have Shiftly",
  older: "You already have Shiftly",
  signer: "You already have Shiftly",
  package: "You already have Shiftly",
  unfit: "Shiftly",
  new: "Trailmap",
  unreadable: "Install from a file",
}

function Install({
  source: start,
  query: first,
  load,
  verdict,
}: {
  source: AppSource
  query: string
  load: Load
  verdict?: ApkVerdict
}) {
  const [source, setSource] = useState(start)
  const [query, setQuery] = useState(first)
  const found = storeApps.filter(
    (app) => app.source === source && `${app.name} ${app.summary}`.toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <>
      <AppHeader title="Install an app" back={{ onClick: () => go("list") }} />
      <Page>
        <StoreSearch
          source={source}
          onSourceChange={(next) => setSource(appSources.find((item) => item === next) ?? source)}
          query={query}
          onQueryChange={setQuery}
          onSubmit={(value) => go("search", value)}
        />
        {source === "file" ? (
          verdict ? (
            <Columns>
              <Panel as="section" padding="lg" className="gap-3">
                <Title>{installTitles[verdict]}</Title>
                <FileCompare verdict={verdict} name={verdict === "new" ? "Trailmap" : "Shiftly"} />
              </Panel>
              {verdict === "new" && <BeforeItStarts />}
            </Columns>
          ) : (
            <ApkDrop
              onFile={(file) => go("file", file.name)}
              upload={load === "loading" ? { name: "trailmap-2.0.apk", progress: 0.45 } : undefined}
              onCancel={() => go("cancel-upload")}
            />
          )
        ) : load === "loading" ? (
          <StoreResultList aria-busy>
            <StoreResultSkeleton />
            <StoreResultSkeleton />
            <StoreResultSkeleton />
          </StoreResultList>
        ) : load === "error" ? (
          <Callout tone="danger" role="alert" title={`${sourceNames[source]} does not answer`}>
            Try again in a minute. The other store and files still work.
          </Callout>
        ) : found.length === 0 ? (
          <Empty
            title={`Nothing with that name in ${sourceNames[source]}`}
            description="Try the other store, or paste a link."
          />
        ) : (
          <section className="grid min-w-0 gap-3">
            <Title>{query.trim() === "" ? "You looked at these before" : "Found"}</Title>
            <StoreResultList>
              {found.map((app) => (
                <StoreResult
                  key={app.id}
                  name={app.name}
                  paint={app.paint}
                  summary={app.summary}
                  rating={app.facts.rating}
                  size={app.facts.size}
                  licence={app.facts.licence}
                  status={
                    app.id === "attic" ? { kind: "update" } : app.id === "notes" ? { kind: "installed" } : undefined
                  }
                  onClick={() => go("store", app.id)}
                />
              ))}
            </StoreResultList>
          </section>
        )}
      </Page>
    </>
  )
}

function StorePage({ id, install, load }: { id: StoreId; install: StoreInstallState; load: Load }) {
  const app = storeApps.find((item) => item.id === id) ?? storeApps[0]!
  const play = app.source === "google-play"
  const fresh = install.kind === "not-installed" || (install.kind === "failed" && !install.installed)
  return (
    <>
      <AppHeader
        title={sourceNames[app.source]}
        back={{ always: true, onClick: () => go("install") }}
        labels={{ back: "Back to the search" }}
      />
      <Page>
        {load === "loading" ? (
          <>
            <StoreHeaderSkeleton />
            <ScreenshotStrip shots={[]} loading />
          </>
        ) : (
          <>
            <StoreHeader
              name={app.name}
              paint={app.paint}
              maker={app.maker}
              summary={app.summary}
              install={install}
              onInstall={() => go("install", app.id)}
              onUpdate={() => go("update", app.id)}
              onCancel={() => go("cancel-install", app.id)}
              onOpen={() => go(app.id)}
            />
            <StoreFacts facts={app.facts} />
            <ScreenshotStrip shots={sampleShots(play ? 5 : 2)} />
            <div className="grid min-w-0 items-start gap-6 @5xl/phone-layout:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
              <div className="grid min-w-0 gap-6">
                <section className="grid min-w-0 gap-2">
                  <Title>What&apos;s new</Title>
                  <ReleaseNotes content={["Rain alerts 15 minutes earlier", "Widget with the next three hours"]} />
                </section>
                <section className="grid min-w-0 gap-2">
                  <Title>About</Title>
                  <StoreText content={sampleStoreText} limit={240} />
                </section>
                {play ? (
                  <section className="grid min-w-0 gap-3">
                    <Title>Ratings</Title>
                    <RatingSummary
                      rating={app.facts.rating ?? 0}
                      ratings={app.facts.ratings}
                      bars={[72, 16, 6, 2, 4]}
                    />
                    <ReviewList
                      reviews={sampleReviews}
                      more={{ hasMore: true, onLoadMore: () => go("more-reviews"), label: "More reviews" }}
                    />
                  </section>
                ) : (
                  <section className="grid min-w-0 gap-2">
                    <Title>Versions</Title>
                    <StoreVersionList
                      versions={[
                        { id: "34", version: "3.4", date: "28 Nov 2026", size: "18 MB", state: "newest" },
                        {
                          id: "33",
                          version: "3.3",
                          date: "2 Oct 2026",
                          size: "18 MB",
                          state: fresh ? "available" : "installed",
                        },
                        {
                          id: "32",
                          version: "3.2",
                          date: "14 Jul 2026",
                          size: "17 MB",
                          state: fresh ? "available" : "older",
                        },
                      ]}
                      onInstall={(version) => go("install-version", version)}
                    />
                  </section>
                )}
              </div>
              <div className="grid min-w-0 gap-4">
                {fresh && <BeforeItStarts />}
                {play ? (
                  <Panel as="section" padding="lg" className="gap-3">
                    <Title>Your data</Title>
                    <p className="text-sm text-muted-foreground">What the developer told Google</p>
                    <KeyValueGrid
                      layout="rows"
                      items={[
                        { id: "shares", label: "Shares", value: "Nothing" },
                        { id: "collects", label: "Collects", value: "Place, for the forecast" },
                        { id: "sent", label: "Sent", value: "Encrypted" },
                        { id: "delete", label: "Delete", value: "You can ask for it" },
                      ]}
                    />
                  </Panel>
                ) : (
                  <Panel as="section" padding="lg" className="gap-3">
                    <Title>Good to know</Title>
                    <StoreNotes notes={[]} />
                  </Panel>
                )}
                <Panel as="section" padding="lg" className="gap-3">
                  <Title>It can ask for</Title>
                  <RequestedPermissions
                    permissions={[
                      { id: "place", label: "Place", description: "For the forecast where you are", risky: true },
                      { id: "notifications", label: "Notifications" },
                    ]}
                  />
                </Panel>
                <StoreLinks
                  links={
                    play
                      ? [
                          { kind: "website", href: "https://example.com/", description: "example.com" },
                          { kind: "email", href: "mailto:hello@example.com", description: "hello@example.com" },
                        ]
                      : [
                          { kind: "source", href: "https://example.org/source", description: "Anyone can read it" },
                          { kind: "issues", href: "https://example.org/issues" },
                          { kind: "donate", href: "https://example.org/donate" },
                        ]
                  }
                />
                <SignerNote maker={app.maker} state={fresh ? "will-check" : "checked"} />
              </div>
            </div>
          </>
        )}
      </Page>
    </>
  )
}

function Phone({ disabledReason }: { disabledReason?: string }) {
  const [mode, setMode] = useState<CameraInputMode>("test-card")
  const [status, setStatus] = useState<CameraInputStatus>("idle")
  const off = disabledReason !== undefined
  return (
    <>
      <AppHeader title="The phone" subtitle={disabledReason ?? "On since 7:02"} back={{ onClick: () => go("list") }} />
      <Page>
        <Columns>
          <section className="grid min-w-0 gap-2">
            <Title>All apps together</Title>
            <LinkRowList>
              <LinkRow
                icon={restartIcon}
                label="Restart the phone"
                description="Apps close for about a minute"
                action="Restart"
                disabled={off}
                onClick={() => go("restart-phone")}
              />
              <LinkRow
                icon={saveIcon}
                label="Save a copy"
                description="Last one today, 3:00"
                action="Save now"
                onClick={() => go("save-copy")}
              />
              <LinkRow
                icon={shieldIcon}
                iconTone="ok"
                label="Android 16"
                description="Up to date"
                action="Check"
                onClick={() => go("check-image")}
              />
              <LinkRow
                icon={spaceIcon}
                label="Space"
                description="41 of 128 GB used"
                action="Clean up"
                onClick={() => go("clean-up")}
              />
            </LinkRowList>
          </section>
          <section className="grid min-w-0 gap-2">
            <Title>What apps see</Title>
            <CameraInputCard
              mode={mode}
              onModeChange={(next) => {
                setMode(next)
                setStatus("idle")
              }}
              status={status}
              onChooseFile={() => go("camera-file")}
              onStart={() => setStatus("active")}
              onStop={() => setStatus("idle")}
              disabledReason={disabledReason}
            />
            <LinkRowList>
              <LinkRow
                icon={placeIcon}
                label="Place"
                description="Riverton"
                action="Change"
                disabled={off}
                onClick={() => go("place")}
              />
              <LinkRow
                icon={profilesIcon}
                label="Profiles"
                description="Main, Work copy"
                action="Manage"
                onClick={() => go("profiles")}
              />
              <LinkRow
                icon={phoneIcon}
                label="Android home screen"
                description="The usual screen, for the rare thing that is not here"
                action="Open"
                onClick={() => go("home-screen")}
              />
            </LinkRowList>
          </section>
        </Columns>
      </Page>
    </>
  )
}

const homeSections: readonly LauncherSection[] = [
  { id: "home", apps: sampleApps.map((app) => ({ id: app.id, name: app.name })) },
]

function HomeScreen() {
  const [sound, setSound] = useState(true)
  const [keyboard, setKeyboard] = useState<KeyboardMode>("device")
  const controls = useMemo(
    () => (
      <StageControls
        onBack={() => go("key-back")}
        onHome={() => go("key-home")}
        onRecents={() => go("key-recents")}
        sound={sound}
        onSoundChange={setSound}
        onPower={() => go("key-power")}
        onRotate={() => go("rotate")}
        keyboardMode={keyboard}
        onKeyboardModeChange={setKeyboard}
        onScreenshot={() => go("screenshot")}
      />
    ),
    [sound, keyboard],
  )
  return (
    <>
      <AppHeader
        title="Android home screen"
        back={{ always: true, onClick: () => go("phone") }}
        labels={{ back: "Back to the phone" }}
      />
      <div className="h-[calc(100%-3.75rem)] min-h-120 min-w-0">
        <DeviceStage label="Android home screen" controls={controls}>
          <div className="size-full min-h-0 min-w-0 overflow-y-auto bg-linear-160 from-wallpaper-from via-wallpaper-via via-60% to-wallpaper-to px-3 py-6 text-stage-foreground">
            <LauncherGrid
              label="Apps on the phone"
              variant="screen"
              columns={4}
              sections={homeSections}
              onOpen={(id) => go(id)}
              onStop={(id) => go("stop-app", id)}
            />
          </div>
        </DeviceStage>
      </div>
    </>
  )
}

const mirrorProject = projectInto(sampleScreenSize)
const mirrorRatio = sampleScreenSize.width / sampleScreenSize.height

function ScreenReaderView({ initial, numbers, dialog }: { initial: ScreenView; numbers: boolean; dialog: boolean }) {
  const [view, setView] = useState<ScreenView>(initial)
  const [talk, setTalk] = useState<"idle" | "listening">(numbers ? "listening" : "idle")
  const windows = dialog ? sampleDialogScreen : sampleChatScreen
  const mirror = (layout: "overlay" | "text") => (
    <DeviceA11yMirror
      windows={windows}
      layout={layout}
      project={mirrorProject}
      onAct={(id, action, args) => go("act", id, action, args)}
      onFocus={(id) => go("focus", id)}
      onNeedMore={(direction, scroller) => go("more", direction, scroller)}
      onFixLabel={(id) => go("fix-label", id)}
    />
  )
  const stage = (
    <DeviceStage
      label="Chatterly on the phone"
      aspectRatio={mirrorRatio}
      overlay={
        <>
          {mirror("overlay")}
          {numbers && (
            <NumberOverlay targets={sampleTapTargets} project={mirrorProject} onPick={(id) => go("tap", id)} />
          )}
        </>
      }
    >
      <SampleScreen paint="var(--color-primary)" title="Mia Novak" rows={7} />
    </DeviceStage>
  )
  return (
    <>
      <AppHeader
        title="Chatterly"
        subtitle="You control the phone"
        back={{ always: true, onClick: () => go("phone") }}
        labels={{ back: "Back to the phone" }}
      />
      <Page>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <SegmentedControl
            aria-label="View"
            value={view}
            onValueChange={(next) => setView(next === "video" || next === "both" ? next : "text")}
          >
            <SegmentedControlItem value="video">Video</SegmentedControlItem>
            <SegmentedControlItem value="text">Text</SegmentedControlItem>
            <SegmentedControlItem value="both">Both</SegmentedControlItem>
          </SegmentedControl>
          <A11yModeBadge />
        </div>
        <div className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(21rem,100%),1fr))] items-start gap-4">
          <div className="grid min-w-0 content-start gap-4">
            {view === "text" ? (
              <Panel padding="lg">{mirror("text")}</Panel>
            ) : (
              <div className="h-150 min-w-0 overflow-hidden rounded-xl">
                {view === "both" ? (
                  stage
                ) : (
                  <DeviceStage label="Chatterly on the phone" aspectRatio={mirrorRatio}>
                    <SampleScreen paint="var(--color-primary)" title="Mia Novak" rows={7} />
                  </DeviceStage>
                )}
              </div>
            )}
            <VoiceControl
              mode="pushToTalk"
              state={talk}
              level={0.5}
              transcript={talk === "listening" ? "show numbers" : undefined}
              shortcut="Control+Space"
              onStart={() => setTalk("listening")}
              onEnd={() => setTalk("idle")}
              onStop={() => setTalk("idle")}
            />
          </div>
          <CaptionsPanel
            className="max-h-110"
            lines={sampleCaptions}
            partial="Oh, and bring the"
            footer="12 minutes of speech today · speech.home.example"
          />
        </div>
      </Page>
    </>
  )
}

interface AppsPageProps {
  view?: View
  app?: string
  tab?: Tab
  states?: Partial<Record<string, AppState>>
  load?: Load
  picture?: "live" | "connecting" | "lost"
  update?: AppUpdateStatus
  updating?: boolean
  source?: AppSource
  query?: string
  verdict?: ApkVerdict
  storeApp?: StoreId
  install?: StoreInstallState
  disabledReason?: string
  onList?: boolean
  screenView?: ScreenView
  numbers?: boolean
  dialog?: boolean
}

const noStates = {}
const available: AppUpdateStatus = { kind: "available" }
const notInstalled: StoreInstallState = { kind: "not-installed" }

function AppsPage({
  view = "board",
  app: appId = "greenleaf",
  tab = "now",
  states = noStates,
  load = "ready",
  picture = "live",
  update = available,
  updating = false,
  source = "google-play",
  query = "",
  verdict,
  storeApp = "weatherly",
  install = notInstalled,
  disabledReason,
  onList = false,
  screenView = "text",
  numbers = false,
  dialog = false,
}: AppsPageProps) {
  const apps = useMemo(
    () => ((view === "board" && load === "empty") || load === "error" ? [] : withStates(states)),
    [states, load, view],
  )
  const updates = apps.filter((app) => app.update !== undefined).length
  const app = apps.find((item) => item.id === appId) ?? sampleApps[0]!
  const list = useMemo(
    () => (
      <Rail
        apps={apps}
        load={view === "board" ? load : "ready"}
        view={view}
        current={appId}
        updates={load === "loading" ? 0 : updates}
      />
    ),
    [apps, load, view, appId, updates],
  )
  const detail = useMemo(
    () => (
      <>
        {view === "board" && <Board apps={apps} load={load} />}
        {view === "app" && (
          <Workspace
            app={app}
            tab={tab}
            load={load}
            picture={picture}
            update={update}
            verdict={verdict}
            disabledReason={disabledReason}
          />
        )}
        {view === "updates" && <Updates apps={load === "empty" ? [] : apps} running={updating} />}
        {view === "install" && <Install source={source} query={query} load={load} verdict={verdict} />}
        {view === "store" && <StorePage id={storeApp} install={install} load={load} />}
        {view === "phone" && <Phone disabledReason={disabledReason} />}
        {view === "home-screen" && <HomeScreen />}
        {view === "screen-reader" && <ScreenReaderView initial={screenView} numbers={numbers} dialog={dialog} />}
      </>
    ),
    [
      view,
      apps,
      load,
      app,
      tab,
      picture,
      update,
      verdict,
      disabledReason,
      updating,
      source,
      query,
      storeApp,
      install,
      screenView,
      numbers,
      dialog,
    ],
  )
  return (
    <PageShell section="apps">
      <PhoneLayout
        list={list}
        detail={detail}
        view={onList ? "list" : "detail"}
        onBack={() => go("list")}
        detailHeader={false}
        listWidth="19.25rem"
        listLabel="Your apps"
        detailLabel="App"
      />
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

export const OnlyList: Story = { args: { onList: true } }

export const Loading: Story = { args: { load: "loading" } }

export const NoApps: Story = { args: { load: "empty" } }

export const PhoneDoesNotAnswer: Story = { args: { load: "error" } }

export const NowAgent: Story = { args: { view: "app" } }

export const NowNeedsYou: Story = { args: { view: "app", app: "northbank" } }

export const NowYou: Story = { args: { view: "app", states: { greenleaf: "you" } } }

export const NowNext: Story = { args: { view: "app", app: "fjord" } }

export const NowReady: Story = { args: { view: "app", app: "attic" } }

export const NowTeach: Story = { args: { view: "app", app: "shiftly" } }

export const NowInstalling: Story = { args: { view: "app", app: "loop", states: { loop: "installing" } } }

export const NowTurnedOff: Story = { args: { view: "app", app: "cabby" } }

export const NowConnecting: Story = { args: { view: "app", picture: "connecting" } }

export const NowLostPicture: Story = { args: { view: "app", picture: "lost" } }

export const PermissionsTab: Story = { args: { view: "app", tab: "permissions" } }

export const PermissionsLocked: Story = {
  args: { view: "app", tab: "permissions", disabledReason: "Only the owner changes this" },
}

export const HistoryTab: Story = { args: { view: "app", tab: "history" } }

export const HistoryLoading: Story = { args: { view: "app", tab: "history", load: "loading" } }

export const HistoryEmpty: Story = { args: { view: "app", tab: "history", load: "empty" } }

export const AppTab: Story = { args: { view: "app", app: "attic", tab: "app" } }

export const AppTabUpdateFailed: Story = {
  args: { view: "app", app: "attic", tab: "app", update: { kind: "failed", reason: "Not enough space on the phone" } },
}

export const AppTabFromFile: Story = { args: { view: "app", app: "shiftly", tab: "app" } }

export const AppTabFileReplaces: Story = { args: { view: "app", app: "shiftly", tab: "app", verdict: "replace" } }

export const AppTabFileOlder: Story = { args: { view: "app", app: "shiftly", tab: "app", verdict: "older" } }

export const AppTabFileOtherSigner: Story = { args: { view: "app", app: "shiftly", tab: "app", verdict: "signer" } }

export const AppTabFileOtherApp: Story = { args: { view: "app", app: "shiftly", tab: "app", verdict: "package" } }

export const UpdatesPage: Story = { args: { view: "updates" } }

export const UpdatesRunning: Story = { args: { view: "updates", updating: true } }

export const UpdatesNone: Story = { args: { view: "updates", load: "empty" } }

export const InstallSearch: Story = { args: { view: "install", query: "weather" } }

export const InstallFDroid: Story = { args: { view: "install", source: "f-droid" } }

export const InstallSearching: Story = { args: { view: "install", load: "loading" } }

export const InstallNothingFound: Story = { args: { view: "install", query: "wetherly" } }

export const InstallFile: Story = { args: { view: "install", source: "file" } }

export const InstallFileUploading: Story = { args: { view: "install", source: "file", load: "loading" } }

export const InstallFileNew: Story = { args: { view: "install", source: "file", verdict: "new" } }

export const InstallFileUnreadable: Story = { args: { view: "install", source: "file", verdict: "unreadable" } }

export const StoreGooglePlay: Story = { args: { view: "store" } }

export const StoreFDroid: Story = { args: { view: "store", storeApp: "ledger" } }

export const StoreInstalled: Story = { args: { view: "store", storeApp: "notes", install: { kind: "installed" } } }

export const StoreUpdate: Story = {
  args: { view: "store", storeApp: "attic", install: { kind: "update", version: "18.4" } },
}

export const StoreInstalling: Story = { args: { view: "store", install: { kind: "installing", progress: 0.34 } } }

export const StoreFailed: Story = {
  args: { view: "store", install: { kind: "failed", reason: "Google Play did not answer. Nothing changed." } },
}

export const StoreUpdateFailed: Story = {
  args: {
    view: "store",
    storeApp: "attic",
    install: { kind: "failed", reason: "Not enough space on the phone", installed: true },
  },
}

export const StoreUpdateWaits: Story = {
  args: { view: "store", storeApp: "attic", install: { kind: "waiting", reason: "Updates when you close the app" } },
}

export const StoreLoading: Story = { args: { view: "store", load: "loading" } }

export const PhonePage: Story = { args: { view: "phone" } }

export const PhoneOff: Story = { args: { view: "phone", disabledReason: "Start the phone first" } }

export const AndroidHomeScreen: Story = { args: { view: "home-screen" } }

export const PhoneTextView: Story = { args: { view: "screen-reader" } }

export const PhoneTextViewDialog: Story = { args: { view: "screen-reader", dialog: true } }

export const PhoneVideoAndText: Story = { args: { view: "screen-reader", screenView: "both" } }

export const PhoneNumbers: Story = { args: { view: "screen-reader", screenView: "both", numbers: true } }
