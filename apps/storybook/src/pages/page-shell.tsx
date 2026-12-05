import { PopcanMark } from "@popcan/brand"
import {
  ActivityPanel,
  ActivitySection,
  AppIcon,
  AppWindow,
  CountBadge,
  IconButton,
  LiveRunCard,
  LiveRunStack,
  QueueRow,
  ScheduleRow,
  SearchTrigger,
  Sidebar,
  SidebarBrand,
  SourceList,
  SourceListGroup,
  SourceListItem,
  StatusBar,
  StatusBarItem,
  StatusBarSpacer,
  StatusDot,
  Toolbar,
  UpdateCard,
  type LiveRunStep,
} from "@popcan/ui"
import { Search } from "lucide-react"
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
  { id: "4", label: "6 of 7 activated, 1 needs a code", detail: 'tap ×5 text="Activate"' },
  { id: "5", label: "Opening the loyalty card", detail: 'tap text="Card"' },
]

const parcelSteps: LiveRunStep[] = [
  { id: "1", label: "Opening Parcelo", detail: "launch app=Parcelo" },
  { id: "2", label: "Reading 3 active parcels", detail: "read list=parcels" },
]

const bankSteps: LiveRunStep[] = [
  { id: "1", label: "Opening Bankly", detail: "launch app=Bankly" },
  { id: "2", label: "Signing in with the vault entry", detail: "fill vault=bankly.login" },
  { id: "3", label: "Opening Statements", detail: 'tap text="Statements"' },
]

const railSteps: LiveRunStep[] = [{ id: "1", label: "Opening RailGo", detail: "launch app=RailGo" }]

const greenleafIcon = <AppIcon name="Greenleaf Market" color="green" size="sm" />
const parceloIcon = <AppIcon name="Parcelo" color="amber" size="sm" />
const banklyIcon = <AppIcon name="Bankly" color="teal" size="sm" />
const railgoIcon = <AppIcon name="RailGo" color="emerald" size="sm" />
const okDot = <StatusDot status="ok" label={null} />
const busyDot = <StatusDot status="busy" label={null} />
const goSection = fn()

const activityPanel = (
  <ActivityPanel counts={{ live: 4, queued: 2, scheduled: 2 }}>
    <LiveRunStack
      preview={
        <>
          {parceloIcon}
          {banklyIcon}
          {railgoIcon}
        </>
      }
    >
      <LiveRunCard
        skill="Greenleaf: activate promos"
        agent="Claude via MCP"
        device="Phone 6.1″"
        app={{ name: "Greenleaf Market", icon: greenleafIcon }}
        steps={promoSteps}
        totalSteps={7}
        onWatch={fn()}
      />
      <LiveRunCard
        skill="Parcelo: track parcels"
        agent="Built-in agent"
        device="Daily"
        app={{ name: "Parcelo", icon: parceloIcon }}
        steps={parcelSteps}
        totalSteps={6}
        onWatch={fn()}
      />
      <LiveRunCard
        skill="Bankly: monthly statement"
        agent="Built-in agent"
        device="Tablet 11″"
        app={{ name: "Bankly", icon: banklyIcon }}
        steps={bankSteps}
        totalSteps={6}
        onWatch={fn()}
      />
      <LiveRunCard
        skill="RailGo: check tomorrow's train"
        agent="Claude via MCP"
        device="Daily"
        app={{ name: "RailGo", icon: railgoIcon }}
        steps={railSteps}
        totalSteps={5}
        onWatch={fn()}
      />
    </LiveRunStack>
    <ActivitySection label="Up next">
      <QueueRow
        icon={<AppIcon name="Notewise" color="yellow" size="sm" />}
        label="Notewise: weekly digest"
        description="Tablet 11″"
        position="next"
      />
      <QueueRow
        icon={<AppIcon name="Test Shop" color="violet" size="sm" />}
        label="Test Shop: smoke test 0.9.0"
        description="Phone 6.1″"
        position="2nd"
      />
      <ScheduleRow label="Daily backup" description="All devices" time="18:00" />
      <ScheduleRow label="Update to image 16.2" description="lab.example.net" time="04:00" />
    </ActivitySection>
    <UpdateCard
      kind="portal"
      title="Portal 2.4 is available"
      subtitle="Smoother streams, new looks"
      onDismiss={fn()}
      className="mt-2"
    />
  </ActivityPanel>
)

function NavItem({ section, current }: { section: Section; current: boolean }) {
  const Icon = section.icon
  const icon = useMemo(() => <Icon />, [Icon])
  const badge = useMemo(
    () =>
      section.count || section.live ? (
        <>
          {section.live ? <StatusDot status="busy" label="Working" /> : null}
          {section.count ? (
            <CountBadge
              count={section.count}
              text={section.countText}
              label={section.countLabel ?? String(section.count)}
              tone={section.countAgent ? "agent-soft" : "brand"}
            />
          ) : null}
        </>
      ) : undefined,
    [section.count, section.countText, section.countLabel, section.countAgent, section.live],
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
    <SourceList label="Sections" highlightOnFocus>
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
  <>
    <SidebarBrand logo={<PopcanMark decorative />} name="popcan" tagline="Your phones, your server" />
    <IconButton label="Search and commands" onClick={fn()}>
      <Search aria-hidden />
    </IconButton>
  </>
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
  const [sidebarWidth, setSidebarWidth] = useState(276)
  const [inspectorWidth, setInspectorWidth] = useState(300)
  const info = sectionOf(section)
  const sidebar = useMemo(
    () => (
      <Sidebar header={sidebarHeader} dock={activity ? activityPanel : undefined}>
        <Navigation current={section} />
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
        <StatusBarItem icon={busyDot}>4 agents working</StatusBarItem>
        <StatusBarItem className="tabular-nums">61 GB free</StatusBarItem>
      </StatusBar>
    ),
    [status],
  )
  return (
    <div className="h-dvh min-h-0">
      <AppWindow
        sidebar={sidebar}
        sidebarSize={{ width: sidebarWidth, onWidthChange: setSidebarWidth, min: 220, max: 380, defaultWidth: 276 }}
        toolbar={toolbar}
        inspector={inspector}
        inspectorLabel={inspectorLabel}
        inspectorSize={
          inspector
            ? { width: inspectorWidth, onWidthChange: setInspectorWidth, min: 260, max: 440, defaultWidth: 300 }
            : undefined
        }
        statusBar={statusBar}
      >
        {children}
      </AppWindow>
    </div>
  )
}

export { PageShell }
