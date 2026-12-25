import { PopcanMark } from "@popcan/brand"
import {
  AccountMenu,
  AppShell,
  FileTree,
  IconButton,
  InboxButton,
  ModeSwitch,
  SectionGroup,
  SectionRow,
  ShellBar,
  Sidebar,
  SidebarTop,
  SourceList,
  SourceListGroup,
  SourceListItem,
  TaskGroup,
  TaskLink,
  type AccountMenuItem,
  type AppShellProps,
  type FileTreeNode,
  type ShellMode,
  type ShellSection,
  type TaskLinkState,
} from "@popcan/ui"
import {
  Bot,
  CalendarDays,
  CreditCard,
  Database,
  File,
  Folder,
  Heart,
  House,
  KeyRound,
  LayoutGrid,
  Mail,
  MessageSquare,
  Moon,
  Newspaper,
  Plus,
  Server,
  Settings,
  Smartphone,
  Trophy,
  Users,
  Zap,
} from "lucide-react"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"

const mainSections: ShellSection[] = [
  { id: "home", label: "Home", icon: <House /> },
  { id: "phone", label: "Phone", icon: <Smartphone />, status: { status: "ok", label: "On" } },
  { id: "apps", label: "Apps", icon: <LayoutGrid />, count: 2, countLabel: "2 updates" },
]

const phoneOffSections = mainSections.map((section) =>
  section.id === "phone" ? { ...section, status: { status: "off" as const, label: "Off" } } : section,
)

const yours: ShellSection[] = [
  { id: "wallet", label: "Wallet", icon: <CreditCard /> },
  { id: "mail", label: "Mail", icon: <Mail /> },
  { id: "messages", label: "Calls and messages", icon: <MessageSquare />, count: 2, countLabel: "2 unread" },
  { id: "contacts", label: "Contacts", icon: <Users /> },
  { id: "calendar", label: "Calendar", icon: <CalendarDays /> },
  { id: "files", label: "Files", icon: <Folder /> },
  { id: "stash", label: "Stash", icon: <KeyRound /> },
  { id: "pages", label: "Pages", icon: <File /> },
]

const tasks: { id: string; title: string; state: TaskLinkState }[] = [
  { id: "groceries", title: "Order the usual groceries", state: "waiting" },
  { id: "promos", title: "Greenleaf: activate promos", state: "live" },
  { id: "statement", title: "Bankly: monthly statement", state: "failed" },
  { id: "train", title: "Find a train for Friday", state: "done" },
]

const accountItems: AccountMenuItem[] = [
  { id: "settings", label: "Settings", icon: <Settings aria-hidden />, onSelect: fn() },
  { id: "usage", label: "Usage", icon: <Zap aria-hidden />, note: "€4.10 today", onSelect: fn() },
  { id: "hosting", label: "Hosting", icon: <Server aria-hidden />, onSelect: fn() },
  { id: "news", label: "News", icon: <Newspaper aria-hidden />, note: "2 new", separated: true, onSelect: fn() },
  { id: "achievements", label: "Achievements", icon: <Trophy aria-hidden />, note: "6 of 12", onSelect: fn() },
  { id: "support", label: "Support Popcan", icon: <Heart aria-hidden />, onSelect: fn() },
]

const skillFiles: FileTreeNode[] = [
  {
    id: "greenleaf",
    name: "greenleaf",
    kind: "folder",
    children: [
      { id: "greenleaf/activate-promos.ts", name: "activate-promos.ts", kind: "file", status: "modified" },
      { id: "greenleaf/budget.ts", name: "budget.ts", kind: "file" },
    ],
  },
  {
    id: "parcelo",
    name: "parcelo",
    kind: "folder",
    children: [{ id: "parcelo/track-parcels.ts", name: "track-parcels.ts", kind: "file" }],
  },
]

const mark = <PopcanMark size={21} decorative />
const inbox = <InboxButton count={2} onClick={fn()} />
const bar = (
  <ShellBar mark={mark} homeHref="#home" onSearch={fn()} inbox={<InboxButton size="lg" count={2} onClick={fn()} />} />
)
const openFolders = ["greenleaf", "parcelo"]
const plusIcon = <Plus />
const botIcon = <Bot />
const databaseIcon = <Database />

const footer = (
  <AccountMenu
    name="Alex"
    server="lab.example.net"
    items={accountItems}
    action={
      <IconButton label="Switch to the Ink look" onClick={fn()}>
        <Moon aria-hidden />
      </IconButton>
    }
  />
)

export interface ShellFrameProps extends Omit<AppShellProps, "sidebar" | "bar" | "sidebarWidth"> {
  mode?: ShellMode
  page: string
  phoneOn?: boolean
  onPage?: (page: string) => void
  onMode?: (mode: ShellMode) => void
}

const ignore = fn()

function Everyday({ page, phoneOn, onPage }: { page: string; phoneOn: boolean; onPage: (page: string) => void }) {
  const [pinned, setPinned] = useState<readonly string[]>(yours.map(({ id }) => id).filter((id) => id !== "pages"))
  return (
    <SourceList label="Popcan" className="gap-4">
      <SourceListGroup>
        {(phoneOn ? mainSections : phoneOffSections).map((section) => (
          <SectionRow key={section.id} section={section} selected={section.id === page} onOpen={onPage} />
        ))}
      </SourceListGroup>
      <SectionGroup
        label="Yours"
        sections={yours}
        pinned={pinned}
        onPinnedChange={setPinned}
        current={page}
        onOpen={onPage}
      />
      <TaskGroup onNew={ignore} onViewAll={() => onPage("tasks")} viewAllSelected={page === "tasks"}>
        {tasks.map(({ id, title, state }) => (
          <TaskLink key={id} title={title} state={state} selected={page === id} onClick={() => onPage(id)} />
        ))}
      </TaskGroup>
    </SourceList>
  )
}

function Develop({ page, onPage }: { page: string; onPage: (page: string) => void }) {
  return (
    <div className="grid min-w-0 gap-4">
      <SourceList label="Develop">
        <SourceListGroup>
          <SourceListItem size="nav" icon={plusIcon} label="New skill" onClick={ignore} />
          <SourceListItem
            size="nav"
            icon={botIcon}
            label="Agent data"
            selected={page === "agent-data"}
            onClick={() => onPage("agent-data")}
          />
          <SourceListItem
            size="nav"
            icon={databaseIcon}
            label="App databases"
            selected={page === "apps-data"}
            onClick={() => onPage("apps-data")}
          />
        </SourceListGroup>
      </SourceList>
      <FileTree
        label="Skill files"
        nodes={skillFiles}
        defaultExpanded={openFolders}
        selectedId={page}
        onSelect={onPage}
      />
    </div>
  )
}

function ShellFrame({
  mode = "everyday",
  page,
  phoneOn = true,
  onPage = ignore,
  onMode = ignore,
  children,
  ...props
}: ShellFrameProps) {
  const [width, setWidth] = useState(264)
  const modes = useMemo(() => <ModeSwitch mode={mode} onModeChange={onMode} />, [mode, onMode])
  const top = useMemo(
    () => (
      <SidebarTop mark={mark} homeHref="#home" onSearch={ignore} searchShortcut="Meta+K" inbox={inbox} modes={modes} />
    ),
    [modes],
  )
  const sidebar = useMemo(
    () => (
      <Sidebar variant="quiet" header={top} footer={footer}>
        {mode === "develop" ? (
          <Develop page={page} onPage={onPage} />
        ) : (
          <Everyday page={page} phoneOn={phoneOn} onPage={onPage} />
        )}
      </Sidebar>
    ),
    [mode, page, phoneOn, onPage, top],
  )
  return (
    <AppShell
      sidebar={sidebar}
      bar={props.header ? undefined : bar}
      sidebarWidth={width}
      onSidebarWidthChange={setWidth}
      {...props}
    >
      {children}
    </AppShell>
  )
}

export { ShellFrame }
