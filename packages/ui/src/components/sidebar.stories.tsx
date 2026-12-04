import type { Meta, StoryObj } from "@storybook/react-vite"
import { Cloud, Plus, Settings, Smartphone } from "lucide-react"
import { fn } from "storybook/test"
import { IconButton } from "./button"
import { Sidebar } from "./sidebar"
import { SourceList, SourceListGroup, SourceListItem } from "./source-list"

const meta = {
  title: "Components/Sidebar",
  component: Sidebar,
  args: {
    header: <span className="text-sm font-semibold">Popcan</span>,
    footer: (
      <IconButton label="Settings" onClick={fn()}>
        <Settings aria-hidden />
      </IconButton>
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
          <SourceListItem icon={<Smartphone />} label="Pixel-ish 6.1″" onClick={fn()} />
        </SourceListGroup>
      </SourceList>
    ),
  },
  decorators: [(Story) => <div className="flex h-80 w-60 overflow-hidden rounded-xl bg-sidebar">{Story()}</div>],
} satisfies Meta<typeof Sidebar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const BodyOnly: Story = { args: { header: undefined, footer: undefined } }
