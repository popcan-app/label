import {
  ConnectionBanner,
  PageHeader,
  Panel,
  SectionHeading,
  type PageAction,
  type PageTab,
  type ShellMode,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Download, Play, Plus } from "lucide-react"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"
import { ShellFrame, type ShellFrameProps } from "./shell-frame"

const meta = {
  title: "Pages/Shell",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const names: Record<string, string> = {
  home: "Home",
  phone: "Phone",
  apps: "Apps",
  wallet: "Wallet",
  mail: "Mail",
  messages: "Calls and messages",
  contacts: "Contacts",
  calendar: "Calendar",
  files: "Files",
  stash: "Stash",
  pages: "Pages",
  tasks: "Tasks",
  groceries: "Order the usual groceries",
  promos: "Greenleaf: activate promos",
  statement: "Bankly: monthly statement",
  train: "Find a train for Friday",
  "agent-data": "Agent data",
  "apps-data": "App databases",
}

const callTabs: PageTab[] = [
  { id: "recent", label: "Recent" },
  { id: "numbers", label: "Numbers" },
]

const callActions: PageAction[] = [
  { id: "new", label: "New message", icon: <Plus aria-hidden />, variant: "primary", onSelect: fn() },
  { id: "wait", label: "Wait for a call", onSelect: fn() },
  { id: "export", label: "Export", icon: <Download aria-hidden />, onSelect: fn() },
]

const skillActions: PageAction[] = [
  { id: "run", label: "Run", icon: <Play aria-hidden />, variant: "primary", onSelect: fn() },
]

const lines = ["Marta Lind", "Parcelo", "Greenleaf Market", "Harbour Dental", "RailGo"]

interface DemoProps extends Partial<Omit<ShellFrameProps, "page" | "mode">> {
  start?: string
  width?: string
}

function Demo({ start = "messages", width, ...props }: DemoProps) {
  const [page, setPage] = useState(start)
  const [tab, setTab] = useState("recent")
  const mode: ShellMode = page.includes("/") || page.endsWith("-data") ? "develop" : "everyday"
  const title = names[page] ?? page.split("/").at(-1) ?? page
  const header = useMemo(() => {
    const calls = page === "messages"
    return (
      <PageHeader
        pageKey={page}
        title={title}
        tabs={calls ? callTabs : undefined}
        tab={tab}
        onTabChange={setTab}
        actions={calls ? callActions : mode === "develop" ? skillActions : undefined}
        status={mode === "develop" ? "Saved" : undefined}
        onBack={page === "groceries" ? () => setPage("tasks") : undefined}
      />
    )
  }, [page, title, tab, mode])
  return (
    <div className="h-dvh min-h-0" style={{ width }}>
      <ShellFrame
        mode={mode}
        page={page}
        onPage={setPage}
        onMode={(next) => setPage(next === "develop" ? "greenleaf/activate-promos.ts" : "home")}
        header={header}
        {...props}
      >
        <div className="mx-auto grid w-full max-w-190 min-w-0 gap-4 px-5 py-7">
          <SectionHeading as="h2" title="Today" />
          <Panel>
            <ul className="grid divide-y divide-border">
              {lines.map((line) => (
                <li key={line} className="min-h-10 min-w-0 truncate py-2.5">
                  {line}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </ShellFrame>
    </div>
  )
}

const lost = <ConnectionBanner onRetry={fn()}>Last update at 14:20. Trying again on its own.</ConnectionBanner>

export const Everyday: Story = { render: () => <Demo /> }

export const Develop: Story = { render: () => <Demo start="greenleaf/activate-promos.ts" /> }

export const Task: Story = { render: () => <Demo start="groceries" /> }

export const ConnectionLost: Story = { render: () => <Demo banner={lost} /> }

export const Narrow: Story = { render: () => <Demo width="390px" /> }

export const NarrowMenu: Story = { render: () => <Demo width="390px" defaultMenuOpen /> }

export const NarrowDevelopMenu: Story = {
  render: () => <Demo start="greenleaf/activate-promos.ts" width="390px" defaultMenuOpen />,
}

export const NarrowConnectionLost: Story = { render: () => <Demo width="390px" banner={lost} /> }

export const RightToLeft: Story = { render: () => <Demo dir="rtl" /> }

export const LargeText: Story = { render: () => <Demo />, globals: { density: "large" } }
