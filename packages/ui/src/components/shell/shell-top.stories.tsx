import { LookGrid, repeatedLandmarks } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Cylinder } from "lucide-react"
import { fn } from "storybook/test"
import { ModeSwitch } from "./mode-switch"
import { InboxButton, ShellBar, SidebarTop } from "./shell-top"

const mark = <Cylinder aria-hidden className="size-5" />
const modes = <ModeSwitch mode="everyday" onModeChange={fn()} />
const inbox = <InboxButton count={2} onClick={fn()} />
const quietInbox = <InboxButton onClick={fn()} />
const fullInbox = <InboxButton count={1234} onClick={fn()} />
const wideInbox = <InboxButton count={2} size="lg" onClick={fn()} />

const meta = {
  title: "Components/SidebarTop",
  component: SidebarTop,
  args: { mark, homeHref: "#home", onSearch: fn(), searchShortcut: "Meta+K", inbox, modes },
  decorators: [(Story) => <div className="w-66 rounded-xl bg-sidebar px-3 py-2">{Story()}</div>],
} satisfies Meta<typeof SidebarTop>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const NothingWaiting: Story = { args: { inbox: quietInbox } }

export const ManyWaiting: Story = { args: { inbox: fullInbox } }

export const NarrowestSidebar: Story = {
  args: { inbox: fullInbox },
  decorators: [(Story) => <div className="w-49">{Story()}</div>],
}

export const Bar: Story = {
  render: () => <ShellBar mark={mark} homeHref="#home" onSearch={fn()} inbox={wideInbox} />,
}

export const RightToLeft: Story = { decorators: [(Story) => <div dir="rtl">{Story()}</div>] }

export const LargeText: Story = { globals: { density: "large" } }

export const Looks: Story = {
  parameters: repeatedLandmarks,
  render: (args) => (
    <LookGrid>
      <SidebarTop {...args} />
    </LookGrid>
  ),
}
