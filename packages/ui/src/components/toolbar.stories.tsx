import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { ChevronLeft, FolderPlus, Upload } from "lucide-react"
import { fn } from "storybook/test"
import { Button, IconButton } from "./button"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs"
import { SearchTrigger, Toolbar } from "./toolbar"

const actions = (
  <>
    <SearchTrigger label="Search" shortcut="⌘K" onClick={fn()} />
    <Button variant="primary" onClick={fn()}>
      <Upload aria-hidden />
      Upload
    </Button>
    <IconButton label="New folder" onClick={fn()}>
      <FolderPlus aria-hidden />
    </IconButton>
  </>
)

const meta = {
  title: "Components/Toolbar",
  component: Toolbar,
  args: { title: "Files", subtitle: "Shared folder", actions },
} satisfies Meta<typeof Toolbar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithTabs: Story = {
  args: {
    title: "Phone 6.1″",
    subtitle: "Running a task",
    tabs: (
      <TabsList aria-label="Device views">
        <TabsTrigger value="screen">Screen</TabsTrigger>
        <TabsTrigger value="logs">Logs</TabsTrigger>
        <TabsTrigger value="traffic">Traffic</TabsTrigger>
      </TabsList>
    ),
  },
  render: (args) => (
    <Tabs defaultValue="screen" className="gap-0">
      <Toolbar {...args} />
      <TabsContent value="screen" className="p-4">
        The phone screen.
      </TabsContent>
      <TabsContent value="logs" className="p-4">
        Logcat lines.
      </TabsContent>
      <TabsContent value="traffic" className="p-4">
        Requests.
      </TabsContent>
    </Tabs>
  ),
}

export const WithBackAndSegments: Story = {
  args: {
    leading: (
      <IconButton label="Back" onClick={fn()}>
        <ChevronLeft aria-hidden className="rtl:rotate-180" />
      </IconButton>
    ),
    tabs: (
      <SegmentedControl aria-label="View" defaultValue="list">
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
      </SegmentedControl>
    ),
  },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={360}>
      <Toolbar {...args} title={text.unbroken} subtitle={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Toolbar {...args} title="الملفات" subtitle="المجلد المشترك" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <Toolbar {...args} />
    </LookGrid>
  ),
}
