import type { Meta, StoryObj } from "@storybook/react-vite"
import { text } from "@popcan/storybook-kit"
import { Cloud, Cylinder, Keyboard, Plus, Search, Settings, Smartphone } from "lucide-react"
import { fn } from "storybook/test"
import { IconButton } from "./button"
import { Sidebar, SidebarBrand, SidebarButton } from "./sidebar"
import { SourceList, SourceListGroup, SourceListItem } from "./source-list"

const meta = {
  title: "Components/Sidebar",
  component: Sidebar,
  args: {
    header: (
      <>
        <SidebarBrand logo={<Cylinder />} name="popcan" tagline="Your phones, your server" />
        <IconButton label="Search and commands" onClick={fn()}>
          <Search aria-hidden />
        </IconButton>
      </>
    ),
    footer: (
      <>
        <SidebarButton icon={<Settings aria-hidden />} label="Settings" shortcut="⌘," onClick={fn()} />
        <SidebarButton icon={<Keyboard aria-hidden />} label="Shortcuts" disabled />
      </>
    ),
    children: (
      <SourceList label="Sections">
        <SourceListGroup
          label="Storage"
          action={
            <IconButton label="Add storage" size="sm" onClick={fn()}>
              <Plus aria-hidden />
            </IconButton>
          }
        >
          <SourceListItem icon={<Cloud />} label="Shared folder" selected onClick={fn()} />
          <SourceListItem icon={<Smartphone />} label="Phone 6.1″" onClick={fn()} />
        </SourceListGroup>
      </SourceList>
    ),
  },
  decorators: [(Story) => <div className="flex h-120 w-69 overflow-hidden rounded-xl bg-sidebar">{Story()}</div>],
} satisfies Meta<typeof Sidebar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const BodyOnly: Story = { args: { header: undefined, footer: undefined } }

export const Quiet: Story = { args: { variant: "quiet" } }

export const WithDock: Story = {
  args: {
    footer: undefined,
    dock: (
      <div className="grid gap-1 pt-2 text-xs">
        <p className="font-semibold">Activity</p>
        <p className="text-muted-foreground">Agent runs sit here, below the sections, and scroll on their own.</p>
      </div>
    ),
  },
}

export const LongBrand: Story = {
  args: {
    header: <SidebarBrand logo={<Cylinder />} name={text.unbroken} tagline={text.long} />,
  },
}
