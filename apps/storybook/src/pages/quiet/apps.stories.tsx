import {
  Button,
  Empty,
  InstalledAppRow,
  Input,
  SegmentedControl,
  SegmentedControlItem,
  StoreRow,
  StoreRowList,
  type AppColor,
  type StoreRowStatus,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Plus, Search } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { QuietContent, QuietPage } from "./content"

type Tab = "all" | "installed" | "updates"

interface Installed {
  name: string
  color: AppColor
  version: string
  next?: string
  news?: string
  size: string
  reason?: string
}

const installed: Installed[] = [
  {
    name: "Greenleaf Market",
    color: "green",
    version: "7.4.1",
    next: "7.5.0",
    news: "Faster checkout and a new Offers tab",
    size: "118 MB",
  },
  { name: "Bankly", color: "teal", version: "12.0", next: "12.1", size: "96 MB", reason: "An agent is using it now" },
  { name: "Parcelo", color: "amber", version: "3.9", size: "41 MB" },
  { name: "Test Shop", color: "violet", version: "0.9.0", size: "22 MB" },
]

interface StoreItem {
  name: string
  maker: string
  color: AppColor
  line: string
  size: string
  status: StoreRowStatus
}

const sections: { title: string; apps: StoreItem[] }[] = [
  {
    title: "Travel",
    apps: [
      {
        name: "RailGo",
        maker: "RailGo Transit",
        color: "emerald",
        line: "Trains, tickets and delays",
        size: "64 MB",
        status: { kind: "installed" },
      },
      {
        name: "Weatherly",
        maker: "Fjord Labs",
        color: "sky",
        line: "Rain by the minute",
        size: "42 MB",
        status: { kind: "available" },
      },
      {
        name: "Keyring",
        maker: "Test Studio",
        color: "slate",
        line: "Keys for shared bikes",
        size: "18 MB",
        status: { kind: "downloading", progress: 0.4 },
      },
      {
        name: "Harbour Maps",
        maker: "Sample Charts",
        color: "blue",
        line: "Sea charts for the weekend",
        size: "210 MB",
        status: { kind: "blocked", reason: "Made for a newer Android than this phone has" },
      },
    ],
  },
  {
    title: "Every day",
    apps: [
      {
        name: "Notewise",
        maker: "Notewise",
        color: "yellow",
        line: "Notes with a weekly digest",
        size: "30 MB",
        status: { kind: "available" },
      },
      {
        name: "FitTrail",
        maker: "Trail Works",
        color: "orange",
        line: "Walks near you",
        size: "57 MB",
        status: { kind: "installing" },
      },
    ],
  },
]

const menu = [
  { id: "open", label: "Open on the phone", onSelect: fn() },
  { id: "remove", label: "Uninstall", tone: "danger" as const, separated: true, onSelect: fn() },
]

const searchIcon = <Search aria-hidden />

function AppsPage({ startTab = "all", startQuery = "" }: { startTab?: Tab; startQuery?: string }) {
  const [tab, setTab] = useState<Tab>(startTab)
  const [query, setQuery] = useState(startQuery)
  const hit = (name: string) => name.toLowerCase().includes(query.trim().toLowerCase())
  const updates = installed.filter((app) => app.next)
  const mine = (tab === "updates" ? updates : installed).filter((app) => hit(app.name))
  const found =
    tab === "all"
      ? sections
          .map(({ title, apps }) => ({ title, apps: apps.filter((app) => hit(app.name)) }))
          .filter((section) => section.apps.length > 0)
      : []
  return (
    <QuietPage page="apps">
      <QuietContent title="Apps">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <Input
            type="search"
            aria-label="Search apps"
            placeholder="Search Google Play and your apps"
            start={searchIcon}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 basis-60"
          />
          <SegmentedControl aria-label="Show" value={tab} onValueChange={(next) => setTab(next as Tab)}>
            <SegmentedControlItem value="all">All</SegmentedControlItem>
            <SegmentedControlItem value="installed">Installed</SegmentedControlItem>
            <SegmentedControlItem value="updates">{`Updates, ${updates.length}`}</SegmentedControlItem>
          </SegmentedControl>
          {tab === "updates" ? (
            <Button variant="neutral" onClick={fn()}>
              Update all
            </Button>
          ) : (
            <Button variant="neutral" onClick={fn()}>
              <Plus aria-hidden />
              Add
            </Button>
          )}
        </div>
        {mine.length > 0 && (
          <section className="min-w-0">
            <h2 className="text-title font-medium">{tab === "updates" ? "Ready to update" : "On your phone"}</h2>
            <StoreRowList>
              {mine.map((app) => (
                <InstalledAppRow
                  key={app.name}
                  name={app.name}
                  color={app.color}
                  version={app.version}
                  nextVersion={app.next}
                  news={app.news}
                  facts={[app.size]}
                  status={app.next ? { kind: "available" } : undefined}
                  disabledReason={app.reason}
                  onUpdate={fn()}
                  onClick={fn()}
                  menu={menu}
                />
              ))}
            </StoreRowList>
          </section>
        )}
        {found.map((section) => (
          <section key={section.title} className="min-w-0">
            <h2 className="text-title font-medium">{section.title}</h2>
            <StoreRowList columns={2}>
              {section.apps.map(({ size, ...app }) => (
                <StoreRow
                  key={app.name}
                  {...app}
                  facts={[size]}
                  onClick={fn()}
                  onInstall={fn()}
                  onCancel={fn()}
                  onOpenApp={fn()}
                />
              ))}
            </StoreRowList>
          </section>
        ))}
        {mine.length === 0 && found.length === 0 && (
          <Empty title={`No apps match “${query}”`} description="Check the spelling." />
        )}
      </QuietContent>
    </QuietPage>
  )
}

const meta = {
  title: "Pages/Apps (quiet)",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <AppsPage /> }

export const Updates: Story = { render: () => <AppsPage startTab="updates" /> }

export const NothingFound: Story = { render: () => <AppsPage startQuery="wetherly" /> }
