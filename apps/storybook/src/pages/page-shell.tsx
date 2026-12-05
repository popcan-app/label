import {
  ActivityPanel,
  ActivitySection,
  AppWindow,
  CountBadge,
  IconButton,
  LiveRunCard,
  LiveRunStack,
  QueueRow,
  ScheduleRow,
  SearchTrigger,
  Sidebar,
  SourceList,
  SourceListGroup,
  SourceListItem,
  StatusBar,
  StatusBarItem,
  StatusBarSpacer,
  StatusDot,
  Toolbar,
  type LiveRunStep,
} from "@popcan/ui"
import { NotebookPen, Search, ShoppingBag } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { SECTION_GROUPS, sectionOf, type SectionId, type Section } from "./sections"

export interface PageShellProps {
  section: SectionId
  title?: ReactNode
  subtitle?: ReactNode
  leading?: ReactNode
  tabs?: ReactNode
  actions?: ReactNode
  inspector?: ReactNode
  inspectorLabel?: string
  status?: ReactNode
  activity?: boolean
  children: ReactNode
}

const promoSteps: LiveRunStep[] = [
  { id: "1", label: "Opening Greenleaf Market", detail: "launch app=Greenleaf" },
  { id: "2", label: "Found 7 promotions on Offers", detail: 'tap text="Offers"' },
  { id: "3", label: "Activating ‘Double points on dairy’", detail: "tap id=promo_dairy" },
]

const parcelSteps: LiveRunStep[] = [
  { id: "1", label: "Opening Parcelo", detail: "launch app=Parcelo" },
  { id: "2", label: "Reading 3 active parcels", detail: "read list=parcels" },
]

const notebookIcon = <NotebookPen />
const shopIcon = <ShoppingBag />
const okDot = <StatusDot status="ok" label={null} />
const busyDot = <StatusDot status="busy" label={null} />
const goSection = fn()

const activityPanel = (
  <ActivityPanel counts={{ live: 2, queued: 2, scheduled: 2 }} onOpenChange={fn()}>
    <LiveRunStack>
      <LiveRunCard
        skill="Greenleaf: activate promos"
        agent="Claude via MCP"
        device="Pixel-ish 6.1″"
        steps={promoSteps}
        totalSteps={7}
        onWatch={fn()}
        onStop={fn()}
      />
      <LiveRunCard
        skill="Parcelo: track parcels"
        agent="Built-in agent"
        device="Daily"
        steps={parcelSteps}
        totalSteps={6}
        onWatch={fn()}
        onStop={fn()}
      />
    </LiveRunStack>
    <ActivitySection label="Up next">
      <QueueRow icon={notebookIcon} label="Notewise: weekly digest" description="Tablet 11″" position="next" />
      <QueueRow icon={shopIcon} label="Test Shop: smoke test 0.9.0" description="Pixel-ish 6.1″" position="2nd" />
      <ScheduleRow label="Daily backup" description="All devices" time="18:00" />
      <ScheduleRow label="Update to image 16.2" description="lab.example.net" time="04:00" />
    </ActivitySection>
  </ActivityPanel>
)

function NavItem({ section, current }: { section: Section; current: boolean }) {
  const Icon = section.icon
  const icon = useMemo(() => <Icon />, [Icon])
  const badge = useMemo(
    () =>
      section.count ? (
        <CountBadge count={section.count} label={section.countLabel ?? String(section.count)} />
      ) : undefined,
    [section.count, section.countLabel],
  )
  return (
    <SourceListItem
      icon={icon}
      label={section.label}
      selected={current}
      badge={badge}
      onClick={() => goSection(section.id)}
    />
  )
}

function Navigation({ current }: { current: SectionId }) {
  return (
    <SourceList label="Sections">
      {SECTION_GROUPS.map((group, index) => (
        <SourceListGroup key={group.label ?? index} label={group.label}>
          {group.sections.map((s) => (
            <NavItem key={s.id} section={s} current={s.id === current} />
          ))}
        </SourceListGroup>
      ))}
    </SourceList>
  )
}

const sidebarHeader = (
  <div className="flex min-w-0 flex-1 items-center gap-2">
    <div className="grid min-w-0 flex-1 leading-tight">
      <span className="truncate text-sm font-semibold">popcan</span>
      <span className="truncate text-xs text-muted-foreground">Your phones, your server</span>
    </div>
    <IconButton label="Search and commands" onClick={fn()}>
      <Search aria-hidden />
    </IconButton>
  </div>
)

const searchTrigger = <SearchTrigger shortcut="⌘K" onClick={fn()} />

function PageShell({
  section,
  title,
  subtitle,
  leading,
  tabs,
  actions,
  inspector,
  inspectorLabel,
  status,
  activity = true,
  children,
}: PageShellProps) {
  const [sidebarWidth, setSidebarWidth] = useState(260)
  const [inspectorWidth, setInspectorWidth] = useState(320)
  const info = sectionOf(section)
  const sidebar = useMemo(
    () => (
      <Sidebar header={sidebarHeader}>
        <div className="grid min-w-0 gap-3">
          <Navigation current={section} />
          {activity ? activityPanel : null}
        </div>
      </Sidebar>
    ),
    [section, activity],
  )
  const toolbarActions = useMemo(
    () => (
      <>
        {searchTrigger}
        {actions}
      </>
    ),
    [actions],
  )
  const toolbar = useMemo(
    () => (
      <Toolbar title={title ?? info.label} subtitle={subtitle} leading={leading} tabs={tabs} actions={toolbarActions} />
    ),
    [title, info.label, subtitle, leading, tabs, toolbarActions],
  )
  const statusBar = useMemo(
    () => (
      <StatusBar>
        <StatusBarItem icon={okDot}>Connected to lab.example.net</StatusBarItem>
        <StatusBarItem className="tabular-nums">3 devices · 2 running</StatusBarItem>
        {status ? <StatusBarItem>{status}</StatusBarItem> : null}
        <StatusBarSpacer />
        <StatusBarItem icon={busyDot}>2 agents working</StatusBarItem>
        <StatusBarItem className="tabular-nums">61 GB free</StatusBarItem>
      </StatusBar>
    ),
    [status],
  )
  return (
    <div className="h-dvh min-h-0">
      <AppWindow
        sidebar={sidebar}
        sidebarSize={{ width: sidebarWidth, onWidthChange: setSidebarWidth, min: 220, max: 380 }}
        toolbar={toolbar}
        inspector={inspector}
        inspectorLabel={inspectorLabel}
        inspectorSize={
          inspector ? { width: inspectorWidth, onWidthChange: setInspectorWidth, min: 260, max: 440 } : undefined
        }
        statusBar={statusBar}
      >
        {children}
      </AppWindow>
    </div>
  )
}

export { PageShell }
