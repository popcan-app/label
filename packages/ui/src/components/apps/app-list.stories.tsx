import { LookGrid, many, sampleApps, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ArrowUp, ChevronRight, Plus, Smartphone } from "lucide-react"
import { useState, type ReactNode } from "react"
import { fn } from "storybook/test"
import { CountBadge } from "../count-badge"
import { Empty } from "../empty"
import { Input } from "../input"
import { AppList, AppListGroup, AppListItem, AppListLink, AppListSkeleton, UpdateMark } from "./app-list"
import { appGroupLabels, groupApps, type AppState } from "./app-state"

const meta = {
  title: "Components/Apps/AppList",
  component: AppList,
  args: { label: "Apps" },
} satisfies Meta<typeof AppList>

export default meta
type Story = StoryObj<typeof meta>

interface Row {
  id: string
  name: string
  state: AppState
  paint?: string
  line?: string
  unread?: number
  update?: unknown
  progress?: number | null
}

const open = fn()

function Rows({ apps, selected }: { apps: readonly Row[]; selected?: string }) {
  return groupApps(apps).map((group) => (
    <AppListGroup
      key={group.id}
      label={appGroupLabels[group.id]}
      tone={group.id === "needs-you" ? "warn" : group.id === "in-use" ? "agent" : "neutral"}
      count={group.id === "ready" ? group.apps.length : undefined}
    >
      {group.apps.map((app) => (
        <AppListItem
          key={app.id}
          name={app.name}
          paint={app.paint}
          state={app.state}
          line={app.line}
          unread={app.unread}
          update={Boolean(app.update)}
          progress={app.progress}
          selected={app.id === selected}
          onClick={() => open(app.id)}
        />
      ))}
    </AppListGroup>
  ))
}

const plus = <Plus />
const arrow = <ArrowUp />
const phone = <Smartphone />
const chevron = <ChevronRight className="rtl:-scale-x-100" />
const four = <CountBadge count={4} label="4 updates" tone="neutral" />
const footer = <AppListLink icon={phone} end={chevron} label="Your phone" description="On for 6 days" onClick={open} />

function Search({ value, onValueChange }: { value: string; onValueChange: (value: string) => void }) {
  return (
    <Input
      type="search"
      aria-label="Find an app"
      placeholder="Find an app"
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
    />
  )
}

function Frame({ children }: { children: ReactNode }) {
  return <div className="h-160 w-77 max-w-full overflow-hidden rounded-xl border bg-sidebar">{children}</div>
}

function Whole({ apps = sampleApps, selected }: { apps?: readonly Row[]; selected?: string }) {
  const [query, setQuery] = useState("")
  const found = apps.filter((app) => app.name.toLowerCase().includes(query.toLowerCase()))
  return (
    <Frame>
      <AppList
        label="Apps"
        header={
          <>
            <Search value={query} onValueChange={setQuery} />
            <AppListLink icon={plus} label="Install an app" onClick={open} />
          </>
        }
        footer={footer}
      >
        <AppListLink tone="ok" icon={arrow} end={four} label="Updates" onClick={open} />
        {found.length > 0 ? (
          <Rows apps={found} selected={selected} />
        ) : (
          <Empty title="No app has this name" description="Look for it in Google Play or F-Droid." />
        )}
      </AppList>
    </Frame>
  )
}

export const Default: Story = { render: () => <Whole selected="greenleaf" /> }

export const Installing: Story = {
  render: () => (
    <Whole
      apps={[
        { id: "1", name: "Weatherly", state: "installing", progress: 0.42 },
        { id: "2", name: "Moss Garden", state: "installing", progress: null },
        { id: "3", name: "Keyring", state: "installing", line: "Waits for the other one" },
        { id: "4", name: "Chatter", state: "ready", progress: 0.8, update: true },
      ]}
    />
  ),
}

export const YouAreInside: Story = {
  render: () => <Whole apps={[{ id: "1", name: "Attic", state: "you", line: "Hidden while you are in it" }]} />,
}

export const LongText: Story = {
  render: () => (
    <Whole
      apps={[
        { id: "1", name: text.long, state: "needs-you", line: text.long, unread: 1200, update: true },
        { id: "2", name: text.unbroken, state: "agent", line: text.unbroken },
      ]}
    />
  ),
}

export const Many: Story = {
  render: () => (
    <Whole apps={many(120, (index) => ({ id: `app-${index}`, name: `App ${index + 1}`, state: "ready" }))} />
  ),
}

export const NoApps: Story = {
  render: () => (
    <Frame>
      <AppList label="Apps" footer={footer}>
        <Empty title="No apps yet" description="Install one from Google Play, F-Droid or a file." />
      </AppList>
    </Frame>
  ),
}

export const Loading: Story = {
  render: () => (
    <Frame>
      <AppList label="Apps" aria-busy footer={footer}>
        <AppListSkeleton rows={7} />
      </AppList>
    </Frame>
  ),
}

export const Disabled: Story = {
  render: () => (
    <Frame>
      <AppList label="Apps">
        <AppListGroup label="Ready">
          <AppListItem name="Chatter" state="ready" line="The phone is restarting" disabled />
        </AppListGroup>
      </AppList>
    </Frame>
  ),
}

export const Mark: Story = { render: () => <UpdateMark label="Update ready" /> }

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Whole selected="parcelo" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <AppList label="Apps">
        <Rows apps={sampleApps.slice(0, 6)} selected="chatter" />
      </AppList>
    </LookGrid>
  ),
}
