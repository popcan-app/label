import { LookGrid, many, repeatedLandmarks, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Archive, Download, Plus, Trash } from "lucide-react"
import { useState } from "react"
import { fn } from "storybook/test"
import { Tag } from "../tag"
import { PageHeader, type PageAction, type PageHeaderProps } from "./page-header"

const tabs = [
  { id: "recent", label: "Recent" },
  { id: "numbers", label: "Numbers" },
]

const actions: PageAction[] = [
  { id: "new", label: "New message", icon: <Plus aria-hidden />, variant: "primary", onSelect: fn() },
  { id: "export", label: "Export", icon: <Download aria-hidden />, onSelect: fn() },
  { id: "archive", label: "Archive", icon: <Archive aria-hidden />, iconOnly: true, onSelect: fn() },
  { id: "delete", label: "Delete all", icon: <Trash aria-hidden />, tone: "danger", onSelect: fn() },
]

function Demo(args: PageHeaderProps) {
  const [tab, setTab] = useState(args.tab)
  return <PageHeader {...args} tab={tab} onTabChange={setTab} />
}

const meta = {
  title: "Components/PageHeader",
  component: PageHeader,
  args: { title: "Calls and messages", tabs, tab: "recent", actions },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof PageHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const TitleOnly: Story = { args: { tabs: undefined, actions: undefined } }

export const BackAndStatus: Story = {
  args: { title: "Backups", tabs: undefined, onBack: fn(), status: "Last copy today, 03:00" },
}

export const Medium: Story = { decorators: [(Story) => <div className="w-140">{Story()}</div>] }

export const Narrow: Story = { decorators: [(Story) => <div className="w-97.5">{Story()}</div>] }

export const OwnControls: Story = { args: { actions: undefined, children: <Tag>2 lines</Tag> } }

export const BusyAndDisabled: Story = {
  args: {
    actions: [
      { id: "save", label: "Save", loading: true, onSelect: fn() },
      { id: "undo", label: "Undo", disabled: true, onSelect: fn() },
    ],
  },
}

export const LongText: Story = {
  args: {
    title: text.long,
    status: text.long,
    tabs: many(8, (i) => ({ id: String(i), label: `A tab with a long name ${i + 1}` })),
    tab: "0",
  },
  decorators: [(Story) => <div className="w-140">{Story()}</div>],
}

export const RightToLeft: Story = { args: { dir: "rtl", onBack: fn() } }

export const LargeText: Story = { args: { onBack: fn() }, globals: { density: "large" } }

export const Looks: Story = {
  parameters: repeatedLandmarks,
  render: (args) => (
    <LookGrid>
      <Demo {...args} />
    </LookGrid>
  ),
}
