import { many, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Cylinder, House, LayoutGrid, Smartphone } from "lucide-react"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"
import { Sidebar } from "../sidebar"
import { SourceList, SourceListGroup } from "../source-list"
import { AccountMenu } from "./account-menu"
import { AppShell, type AppShellProps } from "./app-shell"
import { ConnectionBanner } from "./connection-banner"
import { PageHeader } from "./page-header"
import { SectionRow, type ShellSection } from "./section-group"
import { InboxButton, ShellBar, SidebarTop } from "./shell-top"

const sections: ShellSection[] = [
  { id: "home", label: "Home", icon: <House /> },
  { id: "phone", label: "Phone", icon: <Smartphone />, status: { status: "ok", label: "On" } },
  { id: "apps", label: "Apps", icon: <LayoutGrid />, count: 3, countLabel: "3 updates" },
]

const mark = <Cylinder aria-hidden className="size-5" />
const inbox = <InboxButton count={2} />
const wideInbox = <InboxButton count={2} size="lg" />
const top = <SidebarTop mark={mark} homeHref="#home" onSearch={fn()} inbox={inbox} />
const bar = <ShellBar mark={mark} homeHref="#home" onSearch={fn()} inbox={wideInbox} />
const account = <AccountMenu name="Alex" server="lab.example.net" items={[]} />

function Demo(props: Partial<AppShellProps>) {
  const [page, setPage] = useState("home")
  const [width, setWidth] = useState(264)
  const title = sections.find(({ id }) => id === page)?.label ?? ""
  const sidebar = useMemo(
    () => (
      <Sidebar variant="quiet" header={top} footer={account}>
        <SourceList label="Sections">
          <SourceListGroup>
            {sections.map((section) => (
              <SectionRow key={section.id} section={section} selected={section.id === page} onOpen={setPage} />
            ))}
          </SourceListGroup>
        </SourceList>
      </Sidebar>
    ),
    [page],
  )
  const header = useMemo(() => <PageHeader pageKey={page} title={title} />, [page, title])
  return (
    <AppShell
      sidebarWidth={width}
      onSidebarWidthChange={setWidth}
      sidebar={sidebar}
      bar={bar}
      header={header}
      {...props}
    >
      {props.children ?? (
        <ul className="grid p-5">
          {many(30, (i) => (
            <li key={i} className="min-h-8">{`Row ${i + 1}`}</li>
          ))}
        </ul>
      )}
    </AppShell>
  )
}

const meta = {
  title: "Components/AppShell",
  component: AppShell,
  parameters: { layout: "fullscreen", docs: { story: { inline: false, height: "620px" } } },
  args: { sidebar: null, children: undefined },
  render: (args) => <Demo {...args} sidebar={args.sidebar ?? undefined} />,
  decorators: [(Story) => <div className="h-155">{Story()}</div>],
} satisfies Meta<typeof AppShell>

export default meta
type Story = StoryObj<typeof meta>

const demo = (props: Partial<AppShellProps>): Story["render"] => {
  const Render = () => <Demo {...props} />
  return Render
}

export const Default: Story = { render: demo({}) }

export const WithInspector: Story = {
  render: demo({ inspector: <p className="p-4">Details of the chosen row</p>, inspectorLabel: "Details" }),
}

export const ConnectionLost: Story = { render: demo({ banner: <ConnectionBanner onRetry={fn()} /> }) }

export const Narrow: Story = {
  render: demo({}),
  decorators: [(Story) => <div className="h-full w-97.5 border-e">{Story()}</div>],
}

export const NarrowMenuOpen: Story = {
  render: demo({ defaultMenuOpen: true }),
  decorators: [(Story) => <div className="h-full w-97.5 border-e">{Story()}</div>],
}

export const RightToLeft: Story = { render: demo({ dir: "rtl" }) }

export const RightToLeftNarrow: Story = {
  render: demo({ dir: "rtl", defaultMenuOpen: true }),
  decorators: [(Story) => <div className="h-full w-97.5 border-e">{Story()}</div>],
}

export const LargeText: Story = { render: demo({}), globals: { density: "large" } }

export const LongText: Story = {
  render: demo({
    header: <PageHeader title={text.unbroken + text.unbroken} status={text.long} />,
    children: <p className="p-5 [overflow-wrap:anywhere]">{text.unbroken + text.unbroken}</p>,
  }),
}

export const NarrowTopPage: Story = {
  render: demo({ bar: undefined, header: <PageHeader title="Calls and messages" inbox={wideInbox} /> }),
  decorators: [(Story) => <div className="h-full w-97.5 border-e">{Story()}</div>],
}

export const NarrowPageInside: Story = {
  render: demo({ bar: undefined, header: <PageHeader title="Marta Lind" onBack={fn()} inbox={wideInbox} /> }),
  decorators: [(Story) => <div className="h-full w-97.5 border-e">{Story()}</div>],
}
