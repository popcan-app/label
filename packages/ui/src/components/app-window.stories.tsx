import { many } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Cloud, Cylinder, FolderPlus, Inbox, Search, Smartphone, Tablet, Upload } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { AppWindow } from "./app-window"
import { Button, IconButton } from "./button"
import { CountBadge } from "./count-badge"
import { Empty } from "./empty"
import { InspectorGroup, KeyValueList, KeyValueRow, SwitchRow } from "./inspector"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"
import { Sidebar, SidebarBrand } from "./sidebar"
import { SourceList, SourceListGroup, SourceListItem } from "./source-list"
import { StatusBar, StatusBarItem, StatusBarSpacer } from "./status-bar"
import { StatusDot } from "./status-dot"
import { SearchTrigger, Toolbar } from "./toolbar"

const meta = {
  title: "Components/AppWindow",
  component: AppWindow,
  parameters: { layout: "fullscreen", docs: { story: { inline: false, height: "620px" } } },
  decorators: [(Story) => <div className="h-[620px]">{Story()}</div>],
} satisfies Meta<typeof AppWindow>

export default meta
type Story = StoryObj<typeof meta>

const sidebar = (
  <Sidebar
    header={
      <>
        <SidebarBrand logo={<Cylinder />} name="popcan" tagline="Your phones, your server" />
        <IconButton label="Search and commands" onClick={fn()}>
          <Search aria-hidden />
        </IconButton>
      </>
    }
  >
    <SourceList label="Sections" highlightOnFocus>
      <SourceListGroup>
        <SourceListItem
          icon={<Inbox />}
          label="Inbox"
          badge={<CountBadge count={4} label="4 waiting" tone="agent-soft" />}
          onClick={fn()}
        />
      </SourceListGroup>
      <SourceListGroup label="Phones">
        <SourceListItem
          icon={<Smartphone />}
          label="Pixel-ish 6.1″"
          badge={<StatusDot status="busy" label="Running a task" />}
          onClick={fn()}
        />
        <SourceListItem
          icon={<Tablet />}
          label="Tablet 11″"
          badge={<StatusDot status="off" label="Asleep" />}
          onClick={fn()}
        />
      </SourceListGroup>
      <SourceListGroup label="Storage">
        <SourceListItem icon={<Cloud />} label="Shared folder" selected onClick={fn()} />
      </SourceListGroup>
    </SourceList>
  </Sidebar>
)

const toolbar = (
  <Toolbar
    title="Files"
    subtitle="Shared folder"
    tabs={
      <SegmentedControl aria-label="View" defaultValue="list">
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
      </SegmentedControl>
    }
    actions={
      <>
        <SearchTrigger shortcut="⌘K" onClick={fn()} />
        <Button variant="primary" onClick={fn()}>
          <Upload aria-hidden />
          Upload
        </Button>
        <IconButton label="New folder" onClick={fn()}>
          <FolderPlus aria-hidden />
        </IconButton>
      </>
    }
  />
)

const inspector = (
  <>
    <InspectorGroup title="shopping-list.md">
      <KeyValueList>
        <KeyValueRow label="Where" value="Shared folder/" mono />
        <KeyValueRow label="Modified" value="Today, 14:10" />
        <KeyValueRow label="Size" value="1.2 KB" />
      </KeyValueList>
    </InspectorGroup>
    <InspectorGroup title="Agents">
      <SwitchRow label="Can read and write" defaultChecked />
    </InspectorGroup>
  </>
)

const statusBar = (
  <StatusBar>
    <StatusBarItem>7 items</StatusBarItem>
    <StatusBarItem>38 of 200 GB used</StatusBarItem>
    <StatusBarSpacer />
    <StatusBarItem icon={<StatusDot status="ok" label={null} />}>lab.example.net</StatusBarItem>
  </StatusBar>
)

const files = (
  <ul className="grid p-2 text-sm">
    {many(30, (i) => (
      <li key={i} className="flex min-h-8 items-center rounded-md px-2 even:bg-muted">
        {`file-${i + 1}.txt`}
      </li>
    ))}
  </ul>
)

function FilesDemo() {
  const [sidebarWidth, setSidebarWidth] = useState(276)
  const [inspectorWidth, setInspectorWidth] = useState(300)
  return (
    <AppWindow
      sidebar={sidebar}
      sidebarSize={{ width: sidebarWidth, onWidthChange: setSidebarWidth, min: 180, max: 360 }}
      toolbar={toolbar}
      inspector={inspector}
      inspectorSize={{ width: inspectorWidth, onWidthChange: setInspectorWidth, min: 240, max: 420 }}
      statusBar={statusBar}
    >
      {files}
    </AppWindow>
  )
}

export const Files: Story = { args: { children: files }, render: () => <FilesDemo /> }

export const FixedPanels: Story = {
  args: { sidebar, toolbar, statusBar, children: files },
}

export const EmptyContent: Story = {
  args: {
    sidebar,
    toolbar,
    statusBar,
    children: <Empty title="This folder is empty" description="Drop files here to upload them." />,
  },
}

export const RightToLeft: Story = {
  args: { sidebar, toolbar, inspector, statusBar, children: files, dir: "rtl" },
}
